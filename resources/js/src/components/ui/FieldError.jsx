export function FieldError({ message }) {
    if (!message) {
        return null;
    }

    return <p className="mt-1 text-xs font-medium text-rose-600">{Array.isArray(message) ? message[0] : message}</p>;
}
