"""Shared LibreOffice hardening helpers for Python conversion scripts."""

import os

PROXY_ENV_VARS = (
    "http_proxy",
    "https_proxy",
    "all_proxy",
    "HTTP_PROXY",
    "HTTPS_PROXY",
    "ALL_PROXY",
)

HARDENED_XCU = """<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <item oor:path="/org.openoffice.Office.Common/Security/Scripting">
    <prop oor:name="MacroSecurityLevel" oor:type="xs:int"><value>3</value></prop>
    <prop oor:name="ExecutePlugins" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Warning" oor:type="xs:boolean"><value>false</value></prop>
    <prop oor:name="Confirmation" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Java">
    <prop oor:name="Enable" oor:type="xs:boolean"><value>false</value></prop>
  </item>
  <item oor:path="/org.openoffice.Office.Common/Misc">
    <prop oor:name="UseLocking" oor:type="xs:boolean"><value>false</value></prop>
  </item>
</oor:items>"""


def prepare_hardened_profile(profile_dir: str) -> None:
    """Write a hardened LibreOffice UserInstallation profile (macros, Java, plugins, locking disabled)."""
    user_dir = os.path.join(profile_dir, "user")
    os.makedirs(user_dir, exist_ok=True)
    with open(os.path.join(user_dir, "registrymodifications.xcu"), "w", encoding="utf-8") as f:
        f.write(HARDENED_XCU)


def get_soffice_bin() -> str:
    """Resolve the LibreOffice binary from env vars, falling back to 'soffice'."""
    return os.environ.get("LIBREOFFICE_PATH") or os.environ.get("SOFFICE_PATH") or "soffice"


def get_hardened_soffice_args(profile_dir: str) -> list[str]:
    """Return standard headless, hardened LibreOffice CLI flags with isolated UserInstallation."""
    return [
        get_soffice_bin(),
        "--headless",
        "--invisible",
        "--nologo",
        "--nodefault",
        "--nofirststartwizard",
        "--norestore",
        "--nolockcheck",
        f"-env:UserInstallation=file://{profile_dir}",
    ]


def get_hardened_lo_env() -> dict[str, str]:
    """Return a copy of os.environ with outbound proxies stripped and headless VCL flags set."""
    env = os.environ.copy()
    for key in PROXY_ENV_VARS:
        env.pop(key, None)
    env["NO_PROXY"] = "*"
    env["SAL_NO_EXT_HELP"] = "1"
    env["SAL_USE_VCLPLUGIN"] = "svp"
    return env
