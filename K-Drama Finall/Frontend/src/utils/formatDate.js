export default function formatDate(dt) {
    if (!dt) return "";

    const date = new Date(dt);

    if (isNaN(date.getTime())) return "";

    const options = {
        day: "2-digit",
        month: "long",
        year: "numeric"
    };

    const formattedDate = date.toLocaleDateString("id-ID", options);

    return formattedDate;
}