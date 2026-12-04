(function () {
  "use strict";
  if (typeof window === "undefined" || window.__AD_SUPPORT_LOADED__) return;
  window.__AD_SUPPORT_LOADED__ = true;

  var script = document.currentScript;
  var product = (script && script.getAttribute("data-product")) || "agentdaemon";
  var apiBase = ((script && script.getAttribute("data-api-base")) || window.location.origin).replace(/\/+$/, "");

  var BRANDS = {
    agentdaemon: {
      title: "AgentDaemon Support",
      accent: "#d9252f",
      welcome: "Hi! Welcome to AgentDaemon. Ask anything about our products or connect with our team.",
      suggestions: ["What is AgentDaemon?", "Tell me about Arbiter.", "I want to speak to the team."]
    },
    arbiter: {
      title: "Arbiter Support",
      accent: "#b4545a",
      welcome: "Hi! Need help with Arbiter hackathon judging, setup, or team reports? Ask here or reach our founders.",
      suggestions: ["How does Arbiter judge teams?", "How do judges use Arbiter?", "I want to speak to the team."]
    },
    "incident-agent": {
      title: "Incident Agent Support",
      accent: "#d9252f",
      welcome: "Hi! Need help with Push Guard, live error monitoring, or connecting a GitHub repo? Ask here.",
      suggestions: ["How does Push Guard work?", "Which languages are supported?", "I want to speak to the team."]
    },
    gatehub: {
      title: "GATE HUB Support",
      accent: "#8d4b32",
      welcome: "Hi! Need help with GateHub's GATE CSE questions, practice, tests, or study tools? Ask here or reach our team.",
      suggestions: ["Where can I find worked answers?", "How do timed tests work?", "I want to speak to the team."]
    }
  };

  var cfg = BRANDS[product] || BRANDS.agentdaemon;
  function visitorMetadata() {
    if (product === "gatehub") {
      return { url: "https://samuel777822.github.io/GateHub/" };
    }
    return { url: window.location.href, ua: navigator.userAgent };
  }
  var LS_CONV = "ad_support_" + product + "_conv";
  var LS_TOKEN = "ad_support_" + product + "_token";
  var LS_MSGS = "ad_support_" + product + "_msgs";

  var state = {
    open: false,
    loading: false,
    convId: localStorage.getItem(LS_CONV) || null,
    token: localStorage.getItem(LS_TOKEN) || null,
    mode: "ai",
    status: "active",
    messages: [],
    humanStep: "none",
    lastCursor: null
  };

  try {
    var saved = localStorage.getItem(LS_MSGS);
    if (saved) {
      state.messages = JSON.parse(saved) || [];
      recomputeCursor();
    }
  } catch (e) {}

  function recomputeCursor() {
    var latest = null;
    for (var i = 0; i < state.messages.length; i++) {
      var m = state.messages[i];
      if (m && m.id && String(m.id).indexOf("tmp-") !== 0 && String(m.id).indexOf("err-") !== 0 && m.created_at) {
        if (!latest || m.created_at > latest) latest = m.created_at;
      }
    }
    state.lastCursor = latest;
  }

  function saveState() {
    try {
      if (state.convId) localStorage.setItem(LS_CONV, state.convId);
      if (state.token) localStorage.setItem(LS_TOKEN, state.token);
      localStorage.setItem(LS_MSGS, JSON.stringify(state.messages.slice(-100)));
    } catch (e) {}
  }

  function mergeServerMessages(serverMsgs) {
    if (!Array.isArray(serverMsgs) || serverMsgs.length === 0) return false;
    var existingIds = {};
    for (var i = 0; i < state.messages.length; i++) {
      if (state.messages[i] && state.messages[i].id) {
        existingIds[state.messages[i].id] = true;
      }
    }
    var changed = false;
    for (var j = 0; j < serverMsgs.length; j++) {
      var sm = serverMsgs[j];
      if (!sm || !sm.id || existingIds[sm.id]) continue;
      state.messages.push({
        id: sm.id,
        sender_type: sm.sender_type,
        sender_name: sm.sender_name,
        content: sm.content,
        created_at: sm.created_at,
        status: "sent"
      });
      existingIds[sm.id] = true;
      changed = true;
    }
    if (changed) {
      state.messages.sort(function (a, b) {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });
      recomputeCursor();
      saveState();
    }
    return changed;
  }

  var host = document.createElement("div");
  host.id = "ad-support-widget-host";
  document.body.appendChild(host);
  var shadow = host.attachShadow({ mode: "open" });

  var style = document.createElement("style");
  style.textContent = [
    ":host { all: initial; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; }",
    ".fab { position: fixed; right: 20px; bottom: 20px; z-index: 2147483000; width: 54px; height: 54px; border-radius: 50%; border: 0; background: " + cfg.accent + "; color: #fff; cursor: pointer; box-shadow: 0 10px 30px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; font-size: 22px; transition: transform .15s ease; }",
    ".fab:hover { transform: scale(1.06); }",
    ".win { position: fixed; right: 20px; bottom: 86px; z-index: 2147483000; width: 380px; max-width: calc(100vw - 24px); height: 540px; max-height: calc(100vh - 110px); background: #111015; color: #f4f1f7; border: 1px solid rgba(255,255,255,0.12); border-radius: 16px; box-shadow: 0 24px 60px rgba(0,0,0,0.55); display: none; flex-direction: column; overflow: hidden; }",
    ".win.open { display: flex; }",
    ".hdr { padding: 14px 16px; background: #17151c; border-bottom: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: space-between; gap: 8px; }",
    ".hdr-title { font-weight: 600; font-size: 14px; }",
    ".hdr-sub { font-size: 11px; color: #8f8699; }",
    ".hdr-btns { display: flex; gap: 6px; }",
    ".icon-btn { background: transparent; border: 1px solid rgba(255,255,255,0.12); color: #bdb5c6; border-radius: 8px; padding: 4px 8px; font-size: 12px; cursor: pointer; }",
    ".body { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }",
    ".msg { max-width: 82%; padding: 9px 12px; border-radius: 12px; font-size: 13.5px; line-height: 1.45; white-space: pre-wrap; word-break: break-word; }",
    ".msg.visitor { align-self: flex-end; background: rgba(217,37,47,0.22); border: 1px solid rgba(217,37,47,0.35); color: #fff; }",
    ".msg.sending { opacity: 0.65; }",
    ".msg.error { border-color: #ef4444; }",
    ".msg.ai { align-self: flex-start; background: #17151c; border: 1px solid rgba(255,255,255,0.08); }",
    ".msg.admin { align-self: flex-start; background: #17151c; border: 1px solid rgba(255,255,255,0.08); border-left: 3px solid #c9a15a; }",
    ".sender { font-size: 10px; color: #c9a15a; margin-bottom: 3px; font-weight: 600; }",
    ".err-row { font-size: 11px; color: #f87171; margin-top: 4px; display: flex; gap: 8px; align-items: center; }",
    ".retry-btn { background: transparent; border: 1px solid rgba(248,113,113,0.45); color: #fca5a5; border-radius: 6px; padding: 2px 7px; font-size: 11px; cursor: pointer; }",
    ".resolved-banner { align-self: center; text-align: center; background: #17151c; border: 1px solid rgba(201,161,90,0.35); color: #e2c78f; border-radius: 10px; padding: 10px 12px; font-size: 12.5px; }",
    ".sugg { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }",
    ".sugg button { background: transparent; border: 1px solid rgba(255,255,255,0.14); color: #bdb5c6; border-radius: 999px; padding: 6px 11px; font-size: 12px; cursor: pointer; }",
    ".sugg button:hover { border-color: #c9a15a; color: #fff; }",
    ".form-card { background: #17151c; border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }",
    ".form-card input { background: #09070c; border: 1px solid rgba(255,255,255,0.14); color: #fff; border-radius: 8px; padding: 8px 10px; font-size: 13px; }",
    ".btn-primary { background: " + cfg.accent + "; color: #fff; border: 0; border-radius: 8px; padding: 8px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }",
    ".foot { padding: 10px 12px; background: #0d0b10; border-top: 1px solid rgba(255,255,255,0.08); display: flex; gap: 8px; align-items: flex-end; }",
    ".foot textarea { flex: 1; background: #17151c; border: 1px solid rgba(255,255,255,0.12); color: #fff; border-radius: 10px; padding: 8px 10px; font-size: 13.5px; resize: none; font-family: inherit; max-height: 90px; }",
    ".foot textarea:disabled { opacity: 0.5; }",
    ".send { background: " + cfg.accent + "; color: #fff; border: 0; border-radius: 10px; padding: 9px 14px; font-size: 13px; font-weight: 600; cursor: pointer; }",
    ".send:disabled { opacity: 0.45; cursor: not-allowed; }",
    "@media (max-width: 520px) { .win { right: 0; bottom: 0; width: 100vw; max-width: 100vw; height: 100vh; max-height: 100vh; border-radius: 0; } }"
  ].join("\n");
  shadow.appendChild(style);

  var fab = document.createElement("button");
  fab.className = "fab";
  fab.setAttribute("aria-label", "Open " + cfg.title);
  fab.textContent = "💬";
  shadow.appendChild(fab);

  var win = document.createElement("div");
  win.className = "win";
  win.innerHTML = [
    '<div class="hdr">',
    '  <div><div class="hdr-title">' + cfg.title + '</div><div class="hdr-sub" id="mode-lbl">AI Assistant</div></div>',
    '  <div class="hdr-btns"><button class="icon-btn" id="new-btn">New</button><button class="icon-btn" id="close-btn">✕</button></div>',
    '</div>',
    '<div class="body" id="body"></div>',
    '<div class="foot"><textarea id="input" rows="1" placeholder="Ask anything..."></textarea><button class="send" id="send-btn">Send</button></div>'
  ].join("");
  shadow.appendChild(win);

  var bodyEl = shadow.getElementById("body");
  var inputEl = shadow.getElementById("input");
  var sendBtn = shadow.getElementById("send-btn");
  var modeLbl = shadow.getElementById("mode-lbl");

  function render() {
    var isResolved = state.status === "resolved";
    modeLbl.textContent = isResolved
      ? "Conversation resolved"
      : state.mode === "human"
        ? "Connected to team"
        : state.mode === "waiting_human"
          ? "Waiting for team..."
          : "AI Assistant";

    inputEl.disabled = isResolved;
    sendBtn.disabled = isResolved || state.loading;
    inputEl.placeholder = isResolved ? "Conversation resolved — click New to start over" : "Ask anything...";

    bodyEl.innerHTML = "";
    var welcome = document.createElement("div");
    welcome.className = "msg ai";
    welcome.textContent = cfg.welcome;
    bodyEl.appendChild(welcome);

    if (state.messages.length === 0 && !isResolved) {
      var sugg = document.createElement("div");
      sugg.className = "sugg";
      cfg.suggestions.forEach(function (q) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = q;
        b.onclick = function () {
          if (/speak to the team/i.test(q)) {
            state.humanStep = "form";
            render();
          } else {
            sendText(q);
          }
        };
        sugg.appendChild(b);
      });
      bodyEl.appendChild(sugg);
    }

    state.messages.forEach(function (m) {
      var div = document.createElement("div");
      var extra = m.status === "sending" ? " sending" : m.status === "error" ? " error" : "";
      div.className = "msg " + (m.sender_type || "ai") + extra;
      if (m.sender_type === "admin") {
        var s = document.createElement("div");
        s.className = "sender";
        s.textContent = (m.sender_name || "AgentDaemon Team") + " · Admin";
        div.appendChild(s);
      }
      var t = document.createElement("div");
      t.textContent = m.content;
      div.appendChild(t);

      if (m.status === "error") {
        var errRow = document.createElement("div");
        errRow.className = "err-row";
        errRow.innerHTML = "<span>Failed to send</span>";
        var retry = document.createElement("button");
        retry.type = "button";
        retry.className = "retry-btn";
        retry.textContent = "Retry";
        retry.onclick = function () {
          state.messages = state.messages.filter(function (x) { return x.id !== m.id; });
          saveState();
          sendText(m.content);
        };
        errRow.appendChild(retry);
        div.appendChild(errRow);
      }
      bodyEl.appendChild(div);
    });

    if (isResolved) {
      var banner = document.createElement("div");
      banner.className = "resolved-banner";
      banner.textContent = "This conversation has been resolved. Click New above to start a new conversation.";
      bodyEl.appendChild(banner);
    }

    if (state.humanStep === "form" && !isResolved) {
      var card = document.createElement("form");
      card.className = "form-card";
      card.innerHTML =
        '<div><strong>Connect with our founders</strong></div>' +
        '<input id="h-name" placeholder="Your name" required />' +
        '<input id="h-email" type="email" placeholder="Your email" required />' +
        '<button type="submit" class="btn-primary">Request Human Support</button>';
      card.onsubmit = function (e) {
        e.preventDefault();
        var name = shadow.getElementById("h-name").value.trim();
        var email = shadow.getElementById("h-email").value.trim();
        if (!name || !email) return;
        requestHuman(name, email);
      };
      bodyEl.appendChild(card);
    }

    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function ensureConversation() {
    if (state.convId && state.token) {
      return Promise.resolve({ convId: state.convId, token: state.token });
    }
    return fetch(apiBase + "/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product: product,
        metadata: visitorMetadata()
      })
    })
      .then(function (r) {
        if (!r.ok) throw new Error("Failed to start conversation");
        return r.json();
      })
      .then(function (data) {
        state.convId = data.conversation.id;
        state.token = data.sessionToken;
        state.status = data.conversation.status || "active";
        state.mode = data.conversation.mode || "ai";
        saveState();
        return { convId: state.convId, token: state.token };
      });
  }

  function sendText(text) {
    if (!text.trim() || state.loading || state.status === "resolved") return;
    state.loading = true;
    var tmpId = "tmp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    var trimmed = text.trim();
    state.messages.push({
      id: tmpId,
      sender_type: "visitor",
      content: trimmed,
      created_at: new Date().toISOString(),
      status: "sending"
    });
    saveState();
    render();

    ensureConversation()
      .then(function (c) {
        return fetch(apiBase + "/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: c.convId,
            sessionToken: c.token,
            content: trimmed,
            senderType: "visitor"
          })
        });
      })
      .then(function (r) {
        if (r.status === 409) {
          state.status = "resolved";
          state.messages = state.messages.filter(function (m) { return m.id !== tmpId; });
          saveState();
          render();
          return null;
        }
        if (!r.ok) throw new Error("Send failed");
        return r.json();
      })
      .then(function (data) {
        if (!data) return;
        // Replace optimistic message with persisted server message
        state.messages = state.messages.map(function (m) {
          if (m.id === tmpId && data.message) {
            return {
              id: data.message.id,
              sender_type: data.message.sender_type,
              sender_name: data.message.sender_name,
              content: data.message.content,
              created_at: data.message.created_at,
              status: "sent"
            };
          }
          return m;
        });
        if (data.aiMessage) {
          mergeServerMessages([data.aiMessage]);
        }
        if (data.mode) state.mode = data.mode;
        recomputeCursor();
        saveState();
        render();
      })
      .catch(function () {
        state.messages = state.messages.map(function (m) {
          if (m.id === tmpId) {
            return {
              id: "err-" + Date.now(),
              sender_type: "visitor",
              content: trimmed,
              created_at: m.created_at,
              status: "error"
            };
          }
          return m;
        });
        saveState();
        render();
      })
      .finally(function () {
        state.loading = false;
        render();
      });
  }

  function requestHuman(name, email) {
    state.humanStep = "none";
    ensureConversation()
      .then(function (c) {
        return fetch(apiBase + "/api/conversations/" + c.convId + "/takeover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionToken: c.token, visitorName: name, visitorEmail: email })
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error("Takeover failed");
        state.mode = "waiting_human";
        state.messages.push({
          id: "sys-" + Date.now(),
          sender_type: "ai",
          content: "Your request has been sent to our team. Someone will join the conversation shortly.",
          created_at: new Date().toISOString(),
          status: "sent"
        });
        saveState();
        render();
      })
      .catch(function () {
        render();
      });
  }

  function pollMessages() {
    if (!state.open || !state.convId || !state.token) return;
    fetch(apiBase + "/api/conversations/" + state.convId, {
      headers: { "x-session-token": state.token }
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data) return;
        var statusChanged = false;
        if (data.conversation) {
          if (data.conversation.mode && data.conversation.mode !== state.mode) {
            state.mode = data.conversation.mode;
            statusChanged = true;
          }
          if (data.conversation.status && data.conversation.status !== state.status) {
            state.status = data.conversation.status;
            statusChanged = true;
          }
        }
        var msgsChanged = mergeServerMessages(data.messages);
        if (statusChanged || msgsChanged) {
          render();
        }
      })
      .catch(function () {});
  }

  fab.onclick = function () {
    state.open = !state.open;
    win.classList.toggle("open", state.open);
    if (state.open) {
      render();
      pollMessages();
    }
  };
  shadow.getElementById("close-btn").onclick = function () {
    state.open = false;
    win.classList.remove("open");
  };
  shadow.getElementById("new-btn").onclick = function () {
    localStorage.removeItem(LS_CONV);
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_MSGS);
    state.convId = null;
    state.token = null;
    state.mode = "ai";
    state.status = "active";
    state.messages = [];
    state.humanStep = "none";
    state.lastCursor = null;
    render();
  };
  sendBtn.onclick = function () {
    var v = inputEl.value;
    inputEl.value = "";
    sendText(v);
  };
  inputEl.onkeydown = function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      var v = inputEl.value;
      inputEl.value = "";
      sendText(v);
    }
  };

  setInterval(pollMessages, 3000);
})();
