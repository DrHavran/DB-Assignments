export function isCompleted(id) {
    return document.cookie
        .split("; ")
        .includes(`assignment_${id}=1`);
}

export function setCompleted(id, completed) {
    document.cookie = `assignment_${id}=${completed ? 1 : 0}; path=/; SameSite=Lax`;
}