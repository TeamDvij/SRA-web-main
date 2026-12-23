(function () {
    "use strict";
    var form = document.getElementById("homeDocumentSearch");
    var results = document.getElementById("homeSearchResults");
    var input = document.getElementById("homeSearchTerm");
    var dialog = document.getElementById("homeSearchDialog");
    var dialogInput = document.getElementById("dialogSearchTerm");
    if (!form || !results || !input || !dialog || !dialogInput) return;

    var request;
    var version = 0;
    var timer;
    var marathi = document.documentElement.lang !== "en";
    function message(mr, en) {
        results.replaceChildren();
        results.textContent = marathi ? mr : en;
        results.hidden = false;
    }
    function close() {
        version++;
        clearTimeout(timer);
        if (request) request.abort();
        results.hidden = true;
    }
    async function search() {
        var term = dialogInput.value.trim();
        if (!term) { close(); return; }
        if (request) request.abort();
        var current = ++version;
        request = new AbortController();
        message("\u0936\u094b\u0927 \u0938\u0941\u0930\u0942 \u0906\u0939\u0947...", "Searching...");
        try {
            var endpoint = new URL(form.action, window.location.href);
            endpoint.searchParams.set("term", term);
            var response = await fetch(endpoint.href, {
                headers: { "Accept": "application/json" },
                signal: request.signal,
                credentials: "same-origin"
            });
            if (!response.ok) throw new Error("Search request failed");
            var data = await response.json();
            if (current !== version) return;
            results.replaceChildren();
            if (!Array.isArray(data)) throw new Error("Invalid search response");
            data.forEach(function (item) {
                if (!item.DocumentLink) return;
                var path = item.DocumentLink.trim();
                var root = new URL("../", endpoint);
                if (path.indexOf("~/") === 0) path = new URL(path.substring(2), root).href;
                var url;
                try { url = new URL(path, root); } catch (error) { return; }
                if (url.protocol !== "http:" && url.protocol !== "https:") return;
                var link = document.createElement("a");
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                var title = document.createElement("strong");
                title.textContent = item.TableName || "";
                var detail = document.createElement("small");
                detail.textContent = item.Source || "";
                link.append(title, detail);
                results.appendChild(link);
            });
            if (!results.children.length)
                message("\u0915\u094b\u0923\u0924\u0947\u0939\u0940 \u0926\u0938\u094d\u0924\u0910\u0935\u091c \u0938\u093e\u092a\u0921\u0932\u0947 \u0928\u093e\u0939\u0940\u0924.", "No documents found.");
        } catch (error) {
            if (error.name !== "AbortError" && current === version)
                message("\u0936\u094b\u0927 \u092a\u0942\u0930\u094d\u0923 \u091d\u093e\u0932\u093e \u0928\u093e\u0939\u0940. \u092a\u0941\u0928\u094d\u0939\u093e \u092a\u094d\u0930\u092f\u0924\u094d\u0928 \u0915\u0930\u093e.", "Search failed. Please try again.");
        }
    }
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        dialogInput.value = input.value.trim();
        if (!dialogInput.value) { input.focus(); return; }
        if (!dialog.open) dialog.showModal();
        dialogInput.focus();
        search();
    });
    dialogInput.addEventListener("input", function () {
        close();
        timer = setTimeout(search, 300);
    });
    dialog.querySelector(".home-search-close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("close", function () {
        close();
        input.value = dialogInput.value;
        input.focus();
    });
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
    });
}());
