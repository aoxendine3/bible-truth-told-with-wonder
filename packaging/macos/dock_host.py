#!/usr/bin/env python3
"""Native macOS Dock/Taskbar App Host for Bible Truth Told With Wonder.

Runs as a full regular macOS Dock app (NSApplicationActivationPolicyRegular):
  - Displays the app's own icon in the macOS Dock/taskbar while open
  - Provides App Menu (Open ⌘O, Quit ⌘Q) and Dock right-click menu
  - Clicking the Dock icon brings the app back immediately
  - Quitting from the Dock, Menu, or ⌘Q cleanly terminates the bundled Node server
Uses macOS system AppKit via ctypes (zero third-party Python dependencies).
"""
from __future__ import annotations

import ctypes
import ctypes.util
import os
import signal
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path

NS_TERMINATE_NOW = 1
NS_ACTIVATION_POLICY_REGULAR = 0
APP_NAME = "Bible Truth Told With Wonder"


class _ObjC:
    def __init__(self) -> None:
        self.lib = ctypes.cdll.LoadLibrary(ctypes.util.find_library("objc"))
        ctypes.cdll.LoadLibrary("/System/Library/Frameworks/AppKit.framework/AppKit")
        self.lib.objc_getClass.restype = ctypes.c_void_p
        self.lib.objc_getClass.argtypes = [ctypes.c_char_p]
        self.lib.sel_registerName.restype = ctypes.c_void_p
        self.lib.sel_registerName.argtypes = [ctypes.c_char_p]
        self.lib.objc_allocateClassPair.restype = ctypes.c_void_p
        self.lib.objc_allocateClassPair.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_size_t]
        self.lib.class_addMethod.restype = ctypes.c_bool
        self.lib.class_addMethod.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p, ctypes.c_char_p]
        self.lib.objc_registerClassPair.argtypes = [ctypes.c_void_p]
        self._keep = []

    def cls(self, name: str) -> int:
        return self.lib.objc_getClass(name.encode())

    def sel(self, name: str) -> int:
        return self.lib.sel_registerName(name.encode())

    def send(self, obj, selector: str, *args, restype=ctypes.c_void_p, argtypes=()):
        fn = ctypes.CFUNCTYPE(restype, ctypes.c_void_p, ctypes.c_void_p, *argtypes)(
            ctypes.cast(self.lib.objc_msgSend, ctypes.c_void_p).value
        )
        return fn(obj, self.sel(selector), *args)

    def nsstring(self, s: str) -> int:
        return self.send(self.cls("NSString"), "stringWithUTF8String:", s.encode(), argtypes=(ctypes.c_char_p,))

    def method(self, klass, selector: str, types: str, fn, restype, *argtypes) -> None:
        imp = ctypes.CFUNCTYPE(restype, ctypes.c_void_p, ctypes.c_void_p, *argtypes)(fn)
        self._keep.append(imp)
        if not self.lib.class_addMethod(klass, self.sel(selector), ctypes.cast(imp, ctypes.c_void_p), types.encode()):
            raise RuntimeError(f"class_addMethod failed for {selector}")


def _menu_item(o: _ObjC, title: str, action: str, key: str, target=None) -> int:
    item = o.send(
        o.send(o.cls("NSMenuItem"), "alloc"),
        "initWithTitle:action:keyEquivalent:",
        o.nsstring(title),
        o.sel(action),
        o.nsstring(key),
        argtypes=(ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p),
    )
    if target is not None:
        o.send(item, "setTarget:", target, restype=None, argtypes=(ctypes.c_void_p,))
    return item


def _open_app_window(url: str) -> None:
    if Path("/Applications/Google Chrome.app").exists():
        subprocess.Popen(["open", "-na", "Google Chrome", "--args", f"--app={url}"])
    elif Path("/Applications/Brave Browser.app").exists():
        subprocess.Popen(["open", "-na", "Brave Browser", "--args", f"--app={url}"])
    else:
        webbrowser.open(url)


def _wait_health(port: int, timeout_s: float = 10.0) -> None:
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            with opener.open(f"http://127.0.0.1:{port}/api/health", timeout=0.5) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.15)


def main() -> int:
    res_dir = Path(os.environ["BTWW_RES_DIR"])
    data_dir = Path(os.environ["BTWW_DATA_DIR"])
    port = int(os.environ.get("BTWW_PORT", "8790"))
    node_bin = os.environ["BTWW_NODE_BIN"]
    url = f"http://127.0.0.1:{port}/"

    env = dict(os.environ)
    for k in ("HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy", "ALL_PROXY", "all_proxy"):
        env.pop(k, None)
    env["PORT"] = str(port)
    env["STATIC_DIR"] = str(res_dir / "app-dist")
    env["DATA_DIR"] = str(data_dir)
    env["ALLOWED_ORIGINS"] = f"http://127.0.0.1:{port},http://localhost:{port}"

    log_fh = open(data_dir / "fellowship.log", "a", encoding="utf-8")
    proc = subprocess.Popen(
        [node_bin, str(res_dir / "fellowship-server" / "server.js")],
        env=env,
        stdout=log_fh,
        stderr=log_fh,
    )
    _wait_health(port)

    def stop_server() -> int:
        if proc.poll() is None:
            try:
                proc.terminate()
                proc.wait(timeout=4)
            except Exception:
                proc.kill()
        try:
            log_fh.close()
        except Exception:
            pass
        return NS_TERMINATE_NOW

    signal.signal(signal.SIGTERM, lambda *_: sys.exit(stop_server() - 1))

    o = _ObjC()
    klass = o.lib.objc_allocateClassPair(o.cls("NSObject"), b"BibleTruthAppDelegate", 0)
    if not klass:
        raise RuntimeError("Could not allocate BibleTruthAppDelegate")

    o.method(klass, "applicationDidFinishLaunching:", "v@:@",
             lambda s, c, n: _open_app_window(url), None, ctypes.c_void_p)
    o.method(klass, "applicationShouldHandleReopen:hasVisibleWindows:", "c@:@c",
             lambda s, c, a, v: (_open_app_window(url), False)[1], ctypes.c_bool, ctypes.c_void_p, ctypes.c_bool)
    o.method(klass, "applicationShouldTerminate:", "Q@:@",
             lambda s, c, a: stop_server(), ctypes.c_ulong, ctypes.c_void_p)
    o.method(klass, "openUI:", "v@:@",
             lambda s, c, sender: _open_app_window(url), None, ctypes.c_void_p)

    dock_menu_holder = {}
    o.method(klass, "applicationDockMenu:", "@@:@",
             lambda s, c, a: dock_menu_holder["m"], ctypes.c_void_p, ctypes.c_void_p)
    o.lib.objc_registerClassPair(klass)

    app = o.send(o.cls("NSApplication"), "sharedApplication")
    o.send(app, "setActivationPolicy:", NS_ACTIVATION_POLICY_REGULAR, restype=ctypes.c_bool, argtypes=(ctypes.c_long,))

    # Pin the app's icon explicitly on NSApplication so the Dock always renders our custom emblem
    icon_path = str(res_dir / "icon.icns")
    ns_img = o.send(o.send(o.cls("NSImage"), "alloc"), "initWithContentsOfFile:", o.nsstring(icon_path), argtypes=(ctypes.c_void_p,))
    if ns_img:
        o.send(app, "setApplicationIconImage:", ns_img, restype=None, argtypes=(ctypes.c_void_p,))

    delegate = o.send(o.send(klass, "alloc"), "init")

    menubar = o.send(o.send(o.cls("NSMenu"), "alloc"), "init")
    app_item = o.send(o.send(o.cls("NSMenuItem"), "alloc"), "init")
    o.send(menubar, "addItem:", app_item, restype=None, argtypes=(ctypes.c_void_p,))
    app_menu = o.send(o.send(o.cls("NSMenu"), "alloc"), "initWithTitle:", o.nsstring(APP_NAME), argtypes=(ctypes.c_void_p,))
    for item in (
        _menu_item(o, f"Open {APP_NAME}", "openUI:", "o", delegate),
        o.send(o.cls("NSMenuItem"), "separatorItem"),
        _menu_item(o, f"Quit {APP_NAME}", "terminate:", "q"),
    ):
        o.send(app_menu, "addItem:", item, restype=None, argtypes=(ctypes.c_void_p,))
    o.send(app_item, "setSubmenu:", app_menu, restype=None, argtypes=(ctypes.c_void_p,))
    o.send(app, "setMainMenu:", menubar, restype=None, argtypes=(ctypes.c_void_p,))

    dm = o.send(o.send(o.cls("NSMenu"), "alloc"), "init")
    o.send(dm, "addItem:", _menu_item(o, f"Open {APP_NAME}", "openUI:", "", delegate), restype=None, argtypes=(ctypes.c_void_p,))
    dock_menu_holder["m"] = dm

    o.send(app, "setDelegate:", delegate, restype=None, argtypes=(ctypes.c_void_p,))
    o.send(app, "run", restype=None)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
