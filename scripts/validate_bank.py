#!/usr/bin/env python3
"""校验离线题库结构，避免把残缺题带进应用。"""

from __future__ import annotations

import json
import sys
from pathlib import Path

PATH = Path(__file__).resolve().parents[1] / "src" / "data" / "bank.json"


def main() -> None:
    bank = json.loads(PATH.read_text(encoding="utf-8"))
    questions = bank["questions"]
    ids = [item["id"] for item in questions]
    if len(ids) != len(set(ids)):
        raise SystemExit("题目 id 重复")
    if len(questions) < 800:
        raise SystemExit(f"题量过少：{len(questions)}")
    chapters = {item["id"] for item in bank["chapters"]}
    counts = {"judge": 0, "single": 0, "multi": 0}
    for item in questions:
        if item["chapter"] not in chapters:
            raise SystemExit(f"未知章节 {item['id']}")
        if item["type"] not in counts:
            raise SystemExit(f"未知题型 {item['id']}")
        counts[item["type"]] += 1
        keys = [option["key"] for option in item["options"]]
        if len(keys) < 2 or len(keys) != len(set(keys)):
            raise SystemExit(f"选项异常 {item['id']}")
        if not item["answer"] or any(answer not in keys for answer in item["answer"]):
            raise SystemExit(f"答案异常 {item['id']}")
        if item["type"] == "judge" and item["answer"][0] not in {"T", "F"}:
            raise SystemExit(f"判断题答案异常 {item['id']}")
        if item["type"] == "single" and len(item["answer"]) != 1:
            raise SystemExit(f"单选题答案不唯一 {item['id']}")
        if len(item["stem"].strip()) < 6 or len(item["explanation"].strip()) < 16:
            raise SystemExit(f"题干或解析过短 {item['id']}")
    if counts["judge"] < 400 or counts["single"] < 200:
        raise SystemExit(f"题型数量异常 {counts}")
    tricky = bank.get("builtinTricky") or []
    known = set(ids)
    if not 40 <= len(tricky) <= 160:
        raise SystemExit(f"内置易错题数量异常：{len(tricky)}")
    tricky_ids = [item["id"] for item in tricky]
    if len(tricky_ids) != len(set(tricky_ids)) or any(item not in known for item in tricky_ids):
        raise SystemExit("内置易错题 id 无效")
    if any(not item.get("tags") for item in tricky):
        raise SystemExit("内置易错题缺少标签")
    print(f"校验通过：{len(questions)} 题，判断 {counts['judge']}，单选 {counts['single']}，内置易错 {len(tricky)}")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:  # noqa: BLE001
        print(error, file=sys.stderr)
        raise
