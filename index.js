import { getSectionNames, getSection } from "./data.js";
import { isCompleted } from "./cookies.js";

const grid = document.getElementById("grid");
const status = document.getElementById("status");

// Order of groups on the page + description shown next to the letter.
// Add / edit these freely — anything in the JSON with an unlisted letter
// will still render (at the end, alphabetically) but without a description.
const GROUP_ORDER = ["Z", "A", "K"];
const GROUP_DESCRIPTIONS = {
    Z: "Základní úlohy",
    A: "Úlohy s agregacemi",
    K: "Komplexní úlohy, mohou a nemusí obsahovat vše",
};

function groupNames(names) {
    const groups = {};
    for (const name of names) {
        const letter = name[0];
        if (!groups[letter]) groups[letter] = [];
        groups[letter].push(name);
    }
    for (const letter in groups) {
        groups[letter].sort(
            (a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10)
        );
    }
    return groups;
}

async function isSectionCompleted(name) {
    const section = await getSection(name);

    for (const [letter, tasks] of Object.entries(section)) {
        let number = 1;

        for (const task of Object.values(tasks)) {
            const id = `${letter.replaceAll("🍬", "").trim()}${number}`;

            if (!isCompleted(id)) {
                return false;
            }

            number++;
        }
    }

    return true;
}

async function init() {
    try {
        const names = await getSectionNames();
        const groups = groupNames(names);

        const orderedLetters = [
            ...GROUP_ORDER.filter(l => groups[l]),
            ...Object.keys(groups)
                .filter(l => !GROUP_ORDER.includes(l))
                .sort(),
        ];

        for (const letter of orderedLetters) {
            const section = document.createElement("section");
            section.className = "group";

            const h2 = document.createElement("h2");
            h2.textContent = letter;
            const desc = GROUP_DESCRIPTIONS[letter];
            if (desc) {
                const span = document.createElement("span");
                span.textContent = `– ${desc}`;
                h2.appendChild(span);
            }
            section.appendChild(h2);

            const cards = document.createElement("div");
            cards.className = "cards";
            for (const name of groups[letter]) {
                const a = document.createElement("a");
                a.href = `page/assignment.html?section=${encodeURIComponent(name)}`;
                a.textContent = name;

                if (await isSectionCompleted(name)) {
                    a.classList.add("completed");
                }

                cards.appendChild(a);
            }
            section.appendChild(cards);
            grid.appendChild(section);
        }

        status.remove();
    } catch (err) {
        status.textContent = "Nepodařilo se načíst data: " + err.message;
        status.classList.add("error");
    }
}

init();

window.addEventListener("pageshow", async () => {
    for (const card of grid.querySelectorAll(".cards a")) {
        card.classList.toggle(
            "completed",
            await isSectionCompleted(card.textContent)
        );
    }
});