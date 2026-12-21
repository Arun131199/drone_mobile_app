// Turns any failure into a sentence a customer can act on.
// Codes, URLs, "Network Error" and other technical text never reach the screen.

const DEFAULT = "Something went wrong. Please try again";
const NETWORK = "Could not connect. Please check your internet and try again";
const SLOW = "This is taking too long. Please check your internet and try again";
const SERVER = "Our service is busy right now. Please try again in a moment";

const BY_STATUS = {
    401: "Please log in again to continue",
    403: "You do not have access to this",
    413: "The file is too large. Please choose a smaller one",
    429: "Too many tries. Please wait a moment and try again",
    502: SERVER,
    503: SERVER,
    504: SERVER,
};

const TECHNICAL =
    /exception|\b(java|jakarta|org|com)\.[a-z]|\bsql\b|jdbc|hibernate|constraint|\bnull\b|undefined|is not a function|status code|network error|network request failed|unexpected token|json|signature|https?:\/\/|[{}<>]/i;

const isReadable = (message) =>
    typeof message === "string" && message.trim() !== "" && message.length <= 250 && !TECHNICAL.test(message);

/** A message from the server or Razorpay, or the fallback when it is technical or missing. */
export const readable = (message, fallback = DEFAULT) => (isReadable(message) ? message : fallback);

export const errorText = (error, fallback = DEFAULT) => {
    if (typeof error === "string") return readable(error, fallback);
    if (!error) return fallback;

    if (error.response) {
        return readable(error.response.data?.message, BY_STATUS[error.response.status] ?? fallback);
    }
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") return SLOW;
    if (error.isAxiosError || error.code === "ERR_NETWORK" || /network (error|request failed)/i.test(error.message ?? "")) {
        return NETWORK;
    }
    // Our own `throw new Error("...")`; programming errors (TypeError, ...) keep the fallback.
    return error.name === "Error" || !error.name ? readable(error.message, fallback) : fallback;
};

/** For failures after the money has left: never suggest paying again. */
export const paidErrorText = (error, paymentId) =>
    readable(
        error?.response?.data?.message,
        `We received your payment but could not confirm it yet. Please do not pay again. Contact support${paymentId ? ` with payment ID ${paymentId}` : ""}`
    );
