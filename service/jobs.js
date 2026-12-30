import api from "./api";

const unwrapResponse = (response, fallbackMessage = "Job request failed") => {
    const result = response?.data;

    if (!result?.success) {
        throw new Error(result?.message || fallbackMessage);
    }

    return result.data;
};

export const getOpenJobsApi = async () => {
    const response = await api.get("/jobs");
    return unwrapResponse(response, "Could not load job openings");
};

/** Open jobs that still take applications. No login needed. */
export const getPublicJobsApi = async () => {
    const response = await api.get("/jobs/public");
    const list = unwrapResponse(response, "Could not load job openings");
    return Array.isArray(list) ? list : [];
};

/** Visible categories, already in the order set on the admin dashboard. */
export const getJobCategoriesApi = async () => {
    const response = await api.get("/jobs/categories");
    return unwrapResponse(response, "Could not load job categories");
};

export const applyForJobApi = async (
    jobId,
    { name, email, mobileNumber, gender, resumeFile, portfolioUrl, coverNote }
) => {
    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("email", email.trim());
    formData.append("mobileNumber", mobileNumber.trim());
    formData.append("gender", gender);
    formData.append("resume", {
        uri: resumeFile.uri,
        name: resumeFile.name || "resume.pdf",
        type: "application/pdf",
    });

    if (portfolioUrl?.trim()) {
        formData.append("portfolioUrl", portfolioUrl.trim());
    }
    if (coverNote?.trim()) {
        formData.append("coverNote", coverNote.trim());
    }

    const response = await api.post(`/jobs/${jobId}/apply`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });

    return unwrapResponse(response, "Failed to submit application");
};

/** Asks the team for a job that is not in the open positions. */
export const requestJobApi = async ({ jobWanted, name, email, mobileNumber, message, resumeFile }) => {
    const formData = new FormData();
    formData.append("jobWanted", jobWanted.trim());
    formData.append("name", name.trim());
    formData.append("email", email.trim());
    formData.append("mobileNumber", mobileNumber.trim());
    formData.append("message", message.trim());
    formData.append("resume", { uri: resumeFile.uri, name: resumeFile.name, type: "application/pdf" });

    const response = await api.post("/jobs/requests", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return unwrapResponse(response, "Could not send your request");
};

/** My applications, each with its hiring steps (online interview, test, in-person interview). */
export const getMyJobApplicationsApi = async () => {
    const response = await api.get("/jobs/my-applications");
    return unwrapResponse(response, "Could not load your applications") ?? [];
};

/** Starts (or continues) the step 2 test of an application. */
export const startJobTestApi = async (applicationId) => {
    const response = await api.post(`/jobs/applications/${applicationId}/test/start`);
    // server clock vs phone clock, so a wrong phone time does not change the timer
    const serverTime = Date.parse(response.headers?.date ?? "");
    const serverOffsetMs = Number.isNaN(serverTime) ? 0 : serverTime - Date.now();
    return { ...unwrapResponse(response, "Could not start the test"), serverOffsetMs };
};

export const submitJobTestApi = async (applicationId, answers) => {
    const response = await api.post(`/jobs/applications/${applicationId}/test/submit`, { answers });
    return unwrapResponse(response, "Could not submit the test");
};
