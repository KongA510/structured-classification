#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""初始化 Git 仓库，创建 main + develop 两个分支"""
import subprocess
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
print(f"[INFO] 工作目录: {ROOT}")


def run(cmd, check=True):
    print(f"[RUN] {' '.join(cmd)}")
    return subprocess.run(cmd, check=check, capture_output=True, text=True)


def main():
    # 检查是否已经是 git 仓库
    result = subprocess.run(
        ["git", "rev-parse", "--git-dir"],
        capture_output=True, text=True
    )
    if result.returncode == 0:
        print("[SKIP] 已经是 Git 仓库，跳过初始化")
    else:
        # 初始化仓库
        run(["git", "init"])
        run(["git", "checkout", "-b", "main"])

        # 创建 README.md 作为初始文件
        readme_path = os.path.join(ROOT, "README.md")
        if not os.path.exists(readme_path):
            with open(readme_path, "w", encoding="utf-8") as f:
                f.write("# 结构化分类查询界面\n\n基于 Vue3 + Vite + TypeScript + Element Plus 构建的结构化文件分类查询系统。\n")
            print(f"[INFO] 创建 README.md")

        # 添加 .gitignore
        gitignore_path = os.path.join(ROOT, ".gitignore")
        if not os.path.exists(gitignore_path):
            print("[WARN] .gitignore 尚未创建，初始提交将包含所有文件")

        run(["git", "add", "."])
        run(["git", "commit", "-m", "chore: initial commit -- project scaffold"], check=False)

    # 检查 develop 分支是否存在
    result = subprocess.run(
        ["git", "branch", "--list", "develop"],
        capture_output=True, text=True
    )
    if "develop" not in result.stdout:
        run(["git", "checkout", "-b", "develop"])
        print("[OK] develop 分支已创建")
    else:
        run(["git", "checkout", "develop"])
        print("[OK] 已切换到 develop 分支")

    # 显示当前分支状态
    result = subprocess.run(
        ["git", "branch", "--list"],
        capture_output=True, text=True
    )
    print(f"\n[INFO] 当前分支列表:\n{result.stdout}")
    print("\n[DONE] Git 仓库初始化完成: main + develop 分支就绪。")


if __name__ == "__main__":
    main()
