"""
Tidy up explanations in problems.json:
1) Merge lines split mid-sentence (line ends in continuation marker)
2) Normalize whitespace
3) Convert sentence endings to formal -습니다 style

Original is preserved as problems.json.bak (only on first run).
"""
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "problems.json"
BAK = ROOT / "problems.json.bak"

CONTINUATION_RE = re.compile(r"(,|지만|으나|으면|면|으므로|므로|이며|이고|고)\s*$")
WHITESPACE_RE = re.compile(r"\s+")

# Manual overrides for tricky/contracted noun-form endings (longest first)
MANUAL_ENDINGS = [
    ("블록 오버", "블록 오버입니다"),
    ("이 정답", "이 정답입니다"),
    ("의 정답", "의 정답입니다"),
    ("정답이다", "정답입니다"),
    ("정답이지", "정답입니다"),
    ("형태이다", "형태입니다"),
    ("최선이다", "최선입니다"),
    ("의 차이다", "의 차이입니다"),
    ("의 손해다", "의 손해입니다"),
]

# Noun + 다 contractions (these would be wrongly converted by the generic rule)
NOUN_DA = {
    "형태", "손해", "문제", "대기", "리치", "오버", "왕도", "초과", "타쯔",
    "통수", "하나", "예시", "안커", "이페코", "탕야오", "텐즉리", "유효패",
    "면대기", "버리기", "부쿠레", "수", "패", "차이", "최선", "정답", "예외",
    "이유", "기준", "원리", "이론", "원칙", "방법", "선택지", "수단", "치이",
    "대비", "거리", "보너스", "재료", "구조", "배경", "비교", "조건",
}

# Whole-word ending replacements (sentence-final, longest first)
ENDING_MAP = {
    # ~이다
    "이다": "입니다",
    "아니다": "아닙니다",

    # ~한다 family (Sino-Korean verbs)
    "한다": "합니다",
    "한 다": "합니다",
    "구성한다": "구성합니다",
    "선택한다": "선택합니다",
    "진행한다": "진행합니다",
    "고정한다": "고정합니다",
    "결정한다": "결정합니다",
    "활용한다": "활용합니다",
    "사용한다": "사용합니다",
    "이용한다": "이용합니다",
    "추천한다": "추천합니다",
    "오버한다": "오버합니다",
    "의식한다": "의식합니다",
    "대응한다": "대응합니다",
    "확정한다": "확정합니다",
    "주의한다": "주의합니다",
    "시도한다": "시도합니다",
    "비교한다": "비교합니다",
    "확인한다": "확인합니다",
    "기억한다": "기억합니다",
    "필요로 한다": "필요로 합니다",
    "말한다": "말합니다",
    "생각한다": "생각합니다",
    "계속한다": "계속합니다",
    "시작한다": "시작합니다",
    "도달한다": "도달합니다",

    # 된다
    "된다": "됩니다",
    "안 된다": "안 됩니다",
    "잘 된다": "잘 됩니다",
    "되고 만다": "되고 맙니다",

    # 있다 / 없다
    "있다": "있습니다",
    "없다": "없습니다",
    "수 있다": "수 있습니다",
    "수 없다": "수 없습니다",
    "도 있다": "도 있습니다",
    "도 없다": "도 없습니다",
    "가 있다": "가 있습니다",
    "이 있다": "이 있습니다",
    "가 없다": "가 없습니다",
    "이 없다": "이 없습니다",
    "고 있다": "고 있습니다",
    "지 않다": "지 않습니다",
    "않는다": "않습니다",

    # Adjectives — consonant root keeps stem + 습니다
    "좋다": "좋습니다",
    "좋겠다": "좋겠습니다",
    "낫다": "낫습니다",
    "쉽다": "쉽습니다",
    "어렵다": "어렵습니다",
    "높다": "높습니다",
    "낮다": "낮습니다",
    "많다": "많습니다",
    "적다": "적습니다",
    "맞다": "맞습니다",
    "같다": "같습니다",
    "괜찮다": "괜찮습니다",
    "넓다": "넓습니다",
    "좁다": "좁습니다",
    "두텁다": "두텁습니다",
    "얇다": "얇습니다",
    "늦다": "늦습니다",
    "빠르다": "빠릅니다",
    "느리다": "느립니다",
    "이르다": "이릅니다",

    # ~하다 adjectives (Sino-Korean adj, vowel root → ㅂ니다)
    "강하다": "강합니다",
    "약하다": "약합니다",
    "유리하다": "유리합니다",
    "불리하다": "불리합니다",
    "동일하다": "동일합니다",
    "유사하다": "유사합니다",
    "비슷하다": "비슷합니다",
    "안전하다": "안전합니다",
    "위험하다": "위험합니다",
    "필요하다": "필요합니다",
    "충분하다": "충분합니다",
    "부족하다": "부족합니다",
    "가능하다": "가능합니다",
    "불가능하다": "불가능합니다",
    "확실하다": "확실합니다",
    "명확하다": "명확합니다",
    "단순하다": "단순합니다",
    "복잡하다": "복잡합니다",
    "편하다": "편합니다",
    "편리하다": "편리합니다",
    "유효하다": "유효합니다",
    "무효하다": "무효합니다",
    "중요하다": "중요합니다",
    "급하다": "급합니다",
    "안심이다": "안심입니다",

    # ~겠다
    "되겠다": "되겠습니다",
    "맞겠다": "맞겠습니다",
    "있겠다": "있겠습니다",
    "없겠다": "없겠습니다",
    "하겠다": "하겠습니다",
    "보겠다": "보겠습니다",
    "내겠다": "내겠습니다",

    # Common verbs
    "본다": "봅니다",
    "보인다": "보입니다",
    "들린다": "들립니다",
    "들어간다": "들어갑니다",
    "들어온다": "들어옵니다",
    "나간다": "나갑니다",
    "나온다": "나옵니다",
    "돌아간다": "돌아갑니다",
    "돌아온다": "돌아옵니다",
    "가져간다": "가져갑니다",
    "가져온다": "가져옵니다",
    "버린다": "버립니다",
    "어버린다": "어버립니다",
    "노린다": "노립니다",
    "남긴다": "남깁니다",
    "남는다": "남습니다",
    "자른다": "자릅니다",
    "친다": "칩니다",
    "쓴다": "씁니다",
    "둔다": "둡니다",
    "온다": "옵니다",
    "간다": "갑니다",
    "한다": "합니다",
    "준다": "줍니다",
    "받는다": "받습니다",
    "잡는다": "잡습니다",
    "먹는다": "먹습니다",
    "잃는다": "잃습니다",
    "얻는다": "얻습니다",
    "걸린다": "걸립니다",
    "쥔다": "쥡니다",
    "만든다": "만듭니다",
    "느낀다": "느낍니다",
    "쳐낸다": "쳐냅니다",
    "맞춘다": "맞춥니다",
    "잡힌다": "잡힙니다",
    "풀린다": "풀립니다",
    "흐른다": "흐릅니다",
    "오른다": "오릅니다",
    "내린다": "내립니다",
    "쌓인다": "쌓입니다",
    "사라진다": "사라집니다",
    "나타난다": "나타납니다",
    "쉬워진다": "쉬워집니다",
    "어려워진다": "어려워집니다",

    # ~자 suggestions
    "하자": "합시다",
    "보자": "봅시다",
    "두자": "둡시다",
    "가자": "갑시다",
    "오자": "옵시다",
    "쓰자": "씁시다",
    "말자": "맙시다",
    "버리자": "버립시다",
    "노리자": "노립시다",
    "남기자": "남깁시다",
    "자르자": "자릅시다",
    "만들자": "만듭시다",
    "구성하자": "구성합시다",
    "선택하자": "선택합시다",
    "결정하자": "결정합시다",
    "확정하자": "확정합시다",
    "고정하자": "고정합시다",
    "활용하자": "활용합시다",
    "사용하자": "사용합시다",
    "추천하자": "추천합시다",
    "기억하자": "기억합시다",
    "생각하자": "생각합시다",
    "주의하자": "주의합시다",
    "확인하자": "확인합시다",
    "대응하자": "대응합시다",
    "의식하자": "의식합시다",
    "시도하자": "시도합시다",
    "시작하자": "시작합시다",
    "계속하자": "계속합시다",
    "진행하자": "진행합시다",
    "도전하자": "도전합시다",
    "비교하자": "비교합시다",
    "정리하자": "정리합시다",
    "선행하자": "선행합시다",
    "선행한다": "선행합니다",
    "들어두자": "들어둡시다",
    "챙겨두자": "챙겨둡시다",
    "남겨두자": "남겨둡시다",
    "생각해보자": "생각해봅시다",
    "활용해보자": "활용해봅시다",
    "시도해보자": "시도해봅시다",
    "확인해보자": "확인해봅시다",
    "풀어보자": "풀어봅시다",
    "맞춰보자": "맞춰봅시다",
    "물어보자": "물어봅시다",
}


def hangul_parts(syl: str):
    code = ord(syl) - 0xAC00
    if 0 <= code < 11172:
        return code // (21 * 28), (code % (21 * 28)) // 28, code % 28
    return None


def hangul_compose(initial: int, medial: int, final: int) -> str:
    return chr(0xAC00 + initial * 21 * 28 + medial * 28 + final)


def generic_convert(text: str) -> str:
    """Apply general rules for ~ㄴ다 / ~는다 / ~다 / ~자 endings."""
    if text.endswith("는다"):
        return text[:-2] + "습니다"

    if text.endswith("다") and len(text) >= 2:
        # Noun + 다 contractions → noun + 입니다
        for noun in NOUN_DA:
            if text.endswith(noun + "다"):
                return text[:-1] + "입니다"

        prev = text[-2]
        parts = hangul_parts(prev)
        if parts:
            init, med, fin = parts
            if fin == 4:  # syllable ends with ㄴ — verb 'V + ㄴ다'
                new_syl = hangul_compose(init, med, 17)  # ㅂ
                return text[:-2] + new_syl + "니다"
            if fin == 0:  # vowel root → ㅂ니다
                new_syl = hangul_compose(init, med, 17)
                return text[:-2] + new_syl + "니다"
            return text[:-1] + "습니다"

    if text.endswith("자") and len(text) >= 2:
        prev = text[-2]
        parts = hangul_parts(prev)
        if parts:
            init, med, fin = parts
            if fin == 0:
                new_syl = hangul_compose(init, med, 17)  # ㅂ
                return text[:-2] + new_syl + "시다"
            return text[:-1] + "읍시다"

    return text


def convert_sentence(sentence: str) -> str:
    s = sentence.rstrip()
    if not s:
        return s

    # Strip & remember trailing terminal punctuation
    trailing = ""
    while s and s[-1] in ".!?":
        trailing = s[-1] + trailing
        s = s[:-1].rstrip()
    if not s:
        return sentence

    for orig, polite in sorted(MANUAL_ENDINGS, key=lambda kv: -len(kv[0])):
        if s.endswith(orig):
            s = s[: -len(orig)] + polite
            return s + (trailing or ".")

    for orig in sorted(ENDING_MAP, key=len, reverse=True):
        if s.endswith(orig):
            s = s[: -len(orig)] + ENDING_MAP[orig]
            return s + (trailing or ".")

    converted = generic_convert(s)
    if converted != s:
        return converted + (trailing or ".")
    return s + trailing


def convert_line(line: str) -> str:
    """Split into sentences by '. ' and convert each."""
    parts = re.split(r"(?<=\.) +", line)
    return " ".join(convert_sentence(p) for p in parts if p.strip())


def clean_line(line: str) -> str:
    return WHITESPACE_RE.sub(" ", line).strip()


def merge_continuations(lines: list) -> list:
    out: list = []
    buf = ""
    for raw in lines:
        line = clean_line(raw)
        if not line:
            if buf:
                out.append(buf)
                buf = ""
            continue
        buf = f"{buf} {line}" if buf else line
        if not CONTINUATION_RE.search(buf):
            out.append(buf)
            buf = ""
    if buf:
        out.append(buf)
    return out


def main():
    if not BAK.exists():
        shutil.copy(SRC, BAK)
        print(f"Backup written to {BAK.name}")

    data = json.loads(SRC.read_text(encoding="utf-8"))

    before_lines = sum(len(p["explanation"]) for p in data["problems"])
    for p in data["problems"]:
        merged = merge_continuations(p["explanation"])
        p["explanation"] = [convert_line(line) for line in merged]
    after_lines = sum(len(p["explanation"]) for p in data["problems"])

    SRC.write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Lines: {before_lines} -> {after_lines}")


if __name__ == "__main__":
    main()
