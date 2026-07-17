# -*- coding: utf-8 -*-
"""
OpS DNA — launcher desktop
by Joaquim Pedro de Morais Filho · USAcomment.com
"""
from __future__ import annotations

import os
import sys
import threading
import webbrowser
from pathlib import Path

APP_TITLE = "OpS DNA — Joaquim Pedro de Morais Filho | USAcomment.com"
APP_DIR = Path(__file__).resolve().parent / "app"
INDEX = APP_DIR / "index.html"
ICON = APP_DIR / "assets" / "icon.ico"


def resource_path(*parts: str) -> Path:
    if getattr(sys, "frozen", False) and hasattr(sys, "_MEIPASS"):
        base = Path(sys._MEIPASS)
    else:
        base = Path(__file__).resolve().parent
    return base.joinpath(*parts)


def main() -> int:
    index = resource_path("app", "index.html")
    icon = resource_path("app", "assets", "icon.ico")
    if not index.exists():
        # fallback next to exe
        index = Path(__file__).resolve().parent / "app" / "index.html"
    if not index.exists():
        print("ERRO: app/index.html não encontrado:", index)
        return 1

    url = index.as_uri()

    try:
        import webview  # type: ignore
    except ImportError:
        webbrowser.open(url)
        print("pywebview não instalado — abrindo no navegador.")
        return 0

    api_lock = threading.Lock()

    class Api:
        def open_site(self) -> str:
            with api_lock:
                webbrowser.open("https://USAcomment.com")
            return "ok"

        def open_tutorial(self) -> str:
            tut = resource_path("docs", "TUTORIAL_OpS_DNA.txt")
            if tut.exists():
                os.startfile(str(tut))  # noqa: S606
            return "ok"

    window = webview.create_window(
        APP_TITLE,
        url=url,
        width=1360,
        height=860,
        min_size=(1024, 680),
        background_color="#050508",
        js_api=Api(),
    )
    kwargs = {"debug": False}
    if icon.exists():
        # some backends accept icon
        try:
            webview.start(**kwargs)
        except TypeError:
            webview.start()
    else:
        webview.start(**kwargs)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
