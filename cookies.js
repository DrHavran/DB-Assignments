const PREFIX = "assignment_";

export function isCompleted(id) {
    return localStorage.getItem(PREFIX + id) === "1";
}

export function setCompleted(id, completed) {
    const key = PREFIX + id;
    if (completed) {
        localStorage.setItem(key, "1");
    } else {
        localStorage.removeItem(key);
    }
}