"""
나니키루팡 스프레드시트 → problems.json 변환 스크립트

사용법:
    python convert.py input.xlsx problems.json

패 표기 규칙 (텐호 표준):
    - 1m~9m: 만수 (0m = 적5만)
    - 1p~9p: 통수 (0p = 적5통)
    - 1s~9s: 삭수 (0s = 적5삭)
    - 1z~7z: 자패 (1=동, 2=남, 3=서, 4=북, 5=백, 6=발, 7=중)
"""

import json
import re
import sys
import math
import pandas as pd


# ─── 패 파싱 ──────────────────────────────────────────────────────────────

def parse_hand_string(hand_str: str) -> list[str]:
    """
    '34068m2246p67s44z' → ['3m','4m','0m','6m','8m','2p','2p','4p','6p','6p','7s','6s','4z','4z']
    ...가 아니라 원래 순서대로. MPS 표기를 개별 패 배열로 분해.
    """
    if not hand_str or pd.isna(hand_str):
        return []
    tiles = []
    current_nums = []
    for ch in str(hand_str).strip():
        if ch.isdigit():
            current_nums.append(ch)
        elif ch in 'mpsz':
            for n in current_nums:
                tiles.append(f"{n}{ch}")
            current_nums = []
        # 공백·특수문자는 무시
    return tiles


TILE_NAME_MAP = {
    # 수패
    **{f'{i}만': f'{i}m' for i in range(1, 10)},
    **{f'{i}통': f'{i}p' for i in range(1, 10)},
    **{f'{i}삭': f'{i}s' for i in range(1, 10)},
    # 아카 도라
    '아카5만': '0m', '아카5통': '0p', '아카5삭': '0s',
    # 자패
    '동': '1z', '남': '2z', '서': '3z', '북': '4z',
    '백': '5z', '발': '6z', '중': '7z',
}


def parse_single_tile(tile_str: str) -> str | None:
    """
    단일 패 문자열 → 정규화된 패 코드.
    지원: '3p', '6s' 같은 MPS 표기 / '북', '3만' 같은 한글 표기.
    """
    if not tile_str or pd.isna(tile_str):
        return None
    s = str(tile_str).strip()
    m = re.match(r'^([0-9])([mpsz])$', s)
    if m:
        return f"{m.group(1)}{m.group(2)}"
    # 한글 표기 fallback
    if s in TILE_NAME_MAP:
        return TILE_NAME_MAP[s]
    return None


def parse_furo(furo_str: str) -> list[str]:
    """
    운패는 '777z' 같은 식. 한 후로 몸통을 패 배열로 반환.
    (여러 후로가 있을 경우엔 spreadsheet 구조상 1개만 지원되는 듯)
    """
    if not furo_str or pd.isna(furo_str):
        return []
    return parse_hand_string(furo_str)


# ─── 조건 파싱 ────────────────────────────────────────────────────────────

ROUND_WIND_MAP = {'동': 'east', '남': 'south', '서': 'west', '북': 'north'}
SEAT_MAP = {'동': 'east', '남': 'south', '서': 'west', '북': 'north'}


def parse_condition(cond_str: str) -> dict:
    """
    '동1국 동가 7순'                    → 기본 케이스
    '남4국 남가 4순 (화료시 1등)'        → 부기사항 있음
    """
    result = {
        'round_wind': None,    # east/south/...
        'kyoku': None,         # 1~4
        'seat': None,          # east/south/...
        'junme': None,         # 1~
        'note': None,          # 괄호 부기
        'raw': None,
    }
    if not cond_str or pd.isna(cond_str):
        return result
    raw = str(cond_str).strip()
    result['raw'] = raw

    # 괄호 부기 분리
    note_match = re.search(r'\(([^)]+)\)', raw)
    if note_match:
        result['note'] = note_match.group(1).strip()
        raw_core = raw[:note_match.start()].strip()
    else:
        raw_core = raw

    # '동1국 동가 7순' 패턴
    m = re.match(r'^([동남서북])(\d+)국\s+([동남서북])가\s+(\d+)순', raw_core)
    if m:
        result['round_wind'] = ROUND_WIND_MAP.get(m.group(1))
        result['kyoku'] = int(m.group(2))
        result['seat'] = SEAT_MAP.get(m.group(3))
        result['junme'] = int(m.group(4))

    return result


# ─── 유효패 파싱 ──────────────────────────────────────────────────────────


def parse_useful_tiles(raw: str) -> dict:
    """
    '1샨텐 [2통: 12, 6통: 12] 2샨텐 [북: 24]'
    → {
        'min_shanten': 1,
        'groups': [
            {'shanten': 1, 'tiles': [{'tile':'2p','count':12,'name':'2통'}, ...]},
            {'shanten': 2, 'tiles': [{'tile':'4z','count':24,'name':'북'}]}
          ],
        'raw': '...'
      }
    """
    result = {'min_shanten': None, 'groups': [], 'raw': None}
    if not raw or pd.isna(raw):
        return result
    s = str(raw).strip()
    result['raw'] = s

    # 그룹 추출: (텐파이|\d+샨텐) [ ... ]
    # 텐파이는 '0샨텐'에 해당. 닫는 ]가 없어도 다음 그룹 시작이나 문자열 끝까지.
    group_pattern = re.compile(
        r'(텐파이|(\d+)샨텐)\s*\[([^\]]*?)(?:\]|(?=\s*(?:텐파이|\d+샨텐)\s*\[)|$)'
    )
    shantens = []

    for m in group_pattern.finditer(s):
        label, num, content = m.group(1), m.group(2), m.group(3)
        shanten = 0 if label == '텐파이' else int(num)
        tiles = []
        # 항목: 이름: 숫자  (쉼표 구분)
        for item in content.split(','):
            item = item.strip()
            if not item:
                continue
            # '3만: 9', '3만 9', '3만깡: 28' 같은 케이스 처리
            im = re.match(r'^(.+?)\s*[:\s]\s*(\d+)$', item)
            if not im:
                continue
            name = im.group(1).strip()
            count = int(im.group(2))
            # '3만깡' 같은 케이스: 기본 이름 + suffix
            kan = False
            base = name
            if name.endswith('깡'):
                kan = True
                base = name[:-1].strip()
            tile_code = TILE_NAME_MAP.get(base)
            tiles.append({
                'tile': tile_code,         # 파싱 실패 시 None
                'name': name,              # 원본 한글 명
                'count': count,
                'kan': kan,
            })
        shantens.append(shanten)
        result['groups'].append({'shanten': shanten, 'tiles': tiles})

    if shantens:
        result['min_shanten'] = min(shantens)
    return result


# ─── 메인 변환 ────────────────────────────────────────────────────────────

def nan_to_none(x):
    if x is None:
        return None
    if isinstance(x, float) and math.isnan(x):
        return None
    return x


def row_to_problem(row) -> dict | None:
    # 번호가 없으면 스킵
    num = nan_to_none(row.get('번호'))
    if num is None:
        return None
    try:
        problem_id = int(num)
    except (ValueError, TypeError):
        return None

    # 주요 컬럼이 전부 비어있으면 스킵 (미완성 슬롯)
    hand_raw = nan_to_none(row.get('패'))
    cond_raw = nan_to_none(row.get('조건'))
    if hand_raw is None and cond_raw is None:
        return None

    # 해설 1~10 배열로 묶기
    explanation = []
    for i in range(1, 11):
        val = nan_to_none(row.get(f'해설{i}'))
        if val is not None and str(val).strip():
            explanation.append(str(val).strip())

    # 정답
    answers = []
    for key in ('정답1', '정답2'):
        tile = parse_single_tile(nan_to_none(row.get(key)))
        if tile:
            answers.append(tile)

    problem = {
        'id': problem_id,
        'condition': parse_condition(nan_to_none(row.get('조건'))),
        'dora_indicator': parse_single_tile(nan_to_none(row.get('도라표지'))),
        'hand': parse_hand_string(nan_to_none(row.get('패'))),
        'tsumo': parse_single_tile(nan_to_none(row.get('쯔'))),
        'furo': parse_furo(nan_to_none(row.get('운패'))),
        'answers': answers,
        'explanation': explanation,
        'useful_tiles': parse_useful_tiles(nan_to_none(row.get('유효패'))),
    }
    return problem


def convert(xlsx_path: str, out_path: str):
    df = pd.read_excel(xlsx_path, sheet_name='db')
    problems = []
    skipped = 0
    for _, row in df.iterrows():
        p = row_to_problem(row)
        if p is None:
            skipped += 1
            continue
        problems.append(p)

    # id 오름차순 정렬
    problems.sort(key=lambda x: x['id'])

    output = {
        'meta': {
            'source': '나니키루팡 스프레드시트 ver2.0',
            'total': len(problems),
            'tile_encoding': {
                'format': 'MPS notation',
                'suits': {'m': '만수', 'p': '통수', 's': '삭수', 'z': '자패'},
                'aka_dora': "0m/0p/0s는 적5만/적5통/적5삭",
                'honor_tiles': {
                    '1z': '동', '2z': '남', '3z': '서', '4z': '북',
                    '5z': '백', '6z': '발', '7z': '중',
                },
            },
        },
        'problems': problems,
    }

    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"✓ {len(problems)}문제 변환 완료 (스킵: {skipped}개)")
    print(f"  → {out_path}")


if __name__ == '__main__':
    args = sys.argv[1:]
    xlsx = args[0] if len(args) >= 1 else 'input.xlsx'
    out = args[1] if len(args) >= 2 else 'problems.json'
    convert(xlsx, out)
