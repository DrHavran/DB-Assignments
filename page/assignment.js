import { getSection, getSectionNames } from "../data.js";
import { isCompleted, setCompleted } from "../cookies.js";

const params = new URLSearchParams(window.location.search);
const sectionName = params.get("section");

const title = document.getElementById("title");
const content = document.getElementById("content");

function createCheckbox(id, li) {
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.setAttribute("aria-label", "Označit jako hotové");
    checkbox.checked = isCompleted(id);

    li.classList.toggle("completed", checkbox.checked);

    checkbox.addEventListener("change", () => {
        setCompleted(id, checkbox.checked);
        li.classList.toggle("completed", checkbox.checked);
    });

    return checkbox;
}

function createLightbulb() {
    const btn = document.createElement("button");
    btn.className = "note-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Zobrazit poznámku");
    btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
             stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2v.3h6V17c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" />
        </svg>`;
    return btn;
}

function createCopyButton(text) {
    const btn = document.createElement("button");
    btn.className = "copy-toggle";
    btn.type = "button";
    btn.setAttribute("aria-label", "Kopírovat zadání");
    btn.innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
             stroke="currentColor" stroke-width="2"
             stroke-linecap="round" stroke-linejoin="round">
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
        </svg>`;

    btn.addEventListener("click", async () => {
        await navigator.clipboard.writeText(text);

        btn.classList.remove("copied");
        void btn.offsetWidth;
        btn.classList.add("copied");
    });

    return btn;
}

function renderSection(container, section) {
    for (const [letter, tasks] of Object.entries(section)) {
        const heading = document.createElement("h2");
        heading.textContent = letter;
        container.appendChild(heading);

        const list = document.createElement("ol");
        let number = 1;

        for (const task of Object.values(tasks)) {
            const text = typeof task === "string" ? task : task.text;
            const note = typeof task === "string" ? null : task.note;

            const li = document.createElement("li");
            const id = `${letter.replaceAll("🍬", "").trim()}${number}`;

            li.appendChild(createCheckbox(id, li));

            const span = document.createElement("span");
            span.className = "task-text";
            span.textContent = text;
            li.appendChild(span);

            if (note) {
                const btn = createLightbulb();
                const noteEl = document.createElement("div");
                noteEl.className = "task-note";
                noteEl.textContent = note;
                noteEl.hidden = true;

                btn.addEventListener("click", () => {
                    noteEl.hidden = !noteEl.hidden;
                    btn.classList.toggle("active", !noteEl.hidden);
                });

                li.appendChild(btn);
                li.appendChild(noteEl);
            }

            li.appendChild(createCopyButton(`${id} - ${text}`));
            number++;

            list.appendChild(li);
        }
        container.appendChild(list);
    }
}

async function initNavigation() {
    const sections = await getSectionNames();
    const index = sections.indexOf(sectionName);

    const previous = document.getElementById("previous");
    const next = document.getElementById("next");

    if (index > 0) {
        previous.disabled = false;
        previous.textContent = `← Předchozí (${sections[index - 1]})`;

        previous.addEventListener("click", () => {
            window.location.search = `?section=${encodeURIComponent(sections[index - 1])}`;
        });
    }

    if (index >= 0 && index < sections.length - 1) {
        next.disabled = false;
        next.textContent = `Další (${sections[index + 1]}) →`;

        next.addEventListener("click", () => {
            window.location.search = `?section=${encodeURIComponent(sections[index + 1])}`;
        });
    }
}

async function init() {
    if (!sectionName) {
        title.textContent = "Chybí parametr 'section' v URL";
        return;
    }

    title.textContent = sectionName;

    try {
        const section = await getSection(sectionName);
        if (!section) {
            content.textContent = `Sekce "${sectionName}" neexistuje.`;
            return;
        }
        renderSection(content, section);
        await initNavigation();
    } catch (err) {
        content.textContent = "Nepodařilo se načíst data: " + err.message;
    }
}

init();

document.getElementById("back").addEventListener("click", () => {
    window.location.href = "../index.html";
});

document.getElementById("complete-all").addEventListener("click", () => {
    content.querySelectorAll(".task-checkbox").forEach(checkbox => {
        checkbox.checked = true;
        checkbox.dispatchEvent(new Event("change"));
    });
});