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