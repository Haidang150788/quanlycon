package main

// Ban 12 (1.8.2) — Che do khoa web tuyet doi khi lam bai Toan (Exam Lock Mode — chong dung AI)
// + nhan dien tien trinh Roblox cho KhoaCai trong gio thuong.

import (
	"net/url"
	"path/filepath"
	"sort"
	"strings"
)

// Lop bao ve thu 2 trong /etc/hosts khi dang o che do lam bai Toan:
// chan toan bo cac cong cu AI, cong cu tim kiem va trang giai bai tap pho bien.
var tenMienChanLamBai = []string{
	// ChatGPT / OpenAI
	"chatgpt.com", "www.chatgpt.com", "chat.openai.com", "openai.com", "www.openai.com", "api.openai.com", "cdn.oaistatic.com",
	// Gemini / Google AI & Search
	"gemini.google.com", "aistudio.google.com", "bard.google.com", "notebooklm.google.com",
	"google.com", "www.google.com", "google.com.vn", "www.google.com.vn",
	// Claude / Anthropic
	"claude.ai", "www.claude.ai", "anthropic.com", "www.anthropic.com", "api.anthropic.com",
	// Perplexity / Copilot / Bing
	"perplexity.ai", "www.perplexity.ai", "copilot.microsoft.com", "bing.com", "www.bing.com",
	// Poe / DeepSeek / Grok / Mistral / Meta AI / Qwen / Kimi / Search khac
	"poe.com", "www.poe.com", "deepseek.com", "www.deepseek.com", "chat.deepseek.com",
	"grok.com", "www.grok.com", "x.ai", "chat.mistral.ai", "meta.ai", "www.meta.ai",
	"huggingface.co", "chat.qwen.ai", "kimi.moonshot.cn", "you.com", "www.you.com",
	"phind.com", "www.phind.com", "character.ai",
	"duckduckgo.com", "www.duckduckgo.com", "search.brave.com", "coccoc.com", "www.coccoc.com",
	// Cong cu giai Toan & trang loi giai Viet Nam
	"photomath.com", "www.photomath.com", "mathway.com", "www.mathway.com",
	"symbolab.com", "www.symbolab.com", "wolframalpha.com", "www.wolframalpha.com",
	"gauthmath.com", "www.gauthmath.com", "gauth.com", "www.gauth.com",
	"qanda.ai", "www.qanda.ai", "mathgptpro.com", "cymath.com", "www.cymath.com",
	"desmos.com", "www.desmos.com", "geogebra.org", "www.geogebra.org",
	"vietjack.com", "www.vietjack.com", "loigiaihay.com", "www.loigiaihay.com",
	"vndoc.com", "www.vndoc.com", "hoc24.vn", "www.hoc24.vn", "hoc247.net", "www.hoc247.net",
	"olm.vn", "www.olm.vn", "hoidap247.com", "www.hoidap247.com",
	"brainly.com", "www.brainly.com", "colearn.vn", "www.colearn.vn",
	"haylamdo.com", "www.haylamdo.com", "tailieumoi.vn", "www.tailieumoi.vn",
	"toanhoc247.com", "www.toanhoc247.com",
}

// Cac app AI / cong cu lap trinh / terminal bi dong trong luc lam bai Toan.
var ungDungChanLamBai = []string{
	// macOS & chung
	"chatgpt", "openai", "claude", "perplexity", "copilot", "microsoft copilot",
	"poe", "deepseek", "grok", "ollama", "lm studio", "jan", "msty", "cherry studio", "anythingllm",
	"cursor", "windsurf", "antigravity", "visual studio code", "zed",
	"terminal", "iterm2", "iterm", "warp", "alacritty", "kitty", "wezterm", "ghostty", "hyper",
	"raycast", "alfred",
	// Windows
	"chatgpt.exe", "claude.exe", "perplexity.exe", "copilot.exe", "cursor.exe", "windsurf.exe",
	"windowsterminal.exe", "cmd.exe", "powershell.exe", "pwsh.exe",
}

func hostCuaURL(raw string) string {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil {
		return ""
	}
	return strings.ToLower(u.Hostname())
}

func urlChoLamBai(b *Ban, serverURL string) []string {
	if b != nil && b.CheDoLamBai != nil && len(b.CheDoLamBai.UrlCho) > 0 {
		out := make([]string, 0, len(b.CheDoLamBai.UrlCho))
		for _, u := range b.CheDoLamBai.UrlCho {
			if s := strings.TrimSpace(u); s != "" {
				out = append(out, s)
			}
		}
		if len(out) > 0 {
			return out
		}
	}
	goc := strings.TrimRight(strings.TrimSpace(serverURL), "/")
	if goc == "" {
		return nil
	}
	if u, err := url.Parse(goc); err == nil && u.Scheme != "" && u.Host != "" {
		origin := u.Scheme + "://" + u.Host
		return []string{origin + "/hoc", origin + "/api/hoc"}
	}
	return []string{goc + "/hoc", goc + "/api/hoc"}
}

func gopTenMienChanLamBai(tenMienGoc []string, urlHoc string) []string {
	hostServer := hostCuaURL(urlHoc)
	tap := map[string]bool{}
	them := func(m string) {
		m = strings.ToLower(strings.TrimSpace(m))
		if m == "" || (hostServer != "" && m == hostServer) {
			return
		}
		tap[m] = true
	}
	for _, m := range tenMienGoc {
		them(m)
	}
	for _, m := range tenMienChanLamBai {
		them(m)
	}
	out := make([]string, 0, len(tap))
	for m := range tap {
		out = append(out, m)
	}
	sort.Strings(out)
	return out
}

func dsTienTrinhChanLamBai(b *Ban) map[string]bool {
	ds := map[string]bool{}
	if b != nil {
		for _, e := range b.TienTrinh {
			if s := strings.ToLower(strings.TrimSpace(e)); s != "" {
				ds[s] = true
			}
		}
	}
	for _, e := range trinhDuyetKhongExt {
		ds[e] = true
	}
	for _, e := range ungDungChanLamBai {
		ds[e] = true
	}
	return ds
}

// Nhan dien tien trinh Roblox (player, launcher, installer, studio, crash handler, updater)
// de trong gio thuong (dang_choi == true), KhoaCai khong treo/SIGSTOP Roblox.
func laTienTrinhRoblox(ten, duongDan string) bool {
	t := strings.ToLower(strings.TrimSpace(ten))
	if strings.HasPrefix(t, "roblox") {
		return true
	}
	if duongDan == "" {
		return false
	}
	p := strings.ToLower(filepath.ToSlash(strings.TrimSpace(duongDan)))
	base := strings.ToLower(filepath.Base(p))
	if strings.HasPrefix(base, "roblox") {
		return true
	}
	return strings.Contains(p, "/roblox.app/") ||
		strings.Contains(p, "/robloxstudio.app/") ||
		strings.Contains(p, "/robloxplayerinstaller.app/") ||
		strings.Contains(p, "/application support/roblox/") ||
		strings.Contains(p, "/appdata/local/roblox/")
}
