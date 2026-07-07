import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    courseItem: [],
};

const courseSlice = createSlice({
    name: "course",
    initialState,
    reducers: {
        enrollCourses: (state, action) => {

            const existingCourse = state.courseItem.find(
                item => item.id === action.payload.id
            );

            if (!existingCourse) {
                state.courseItem.push(action.payload);
            }

        },
    },
});

export const { enrollCourses } = courseSlice.actions;
export default courseSlice.reducer;