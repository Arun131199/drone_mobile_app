import { errorText } from "../utils/errorText";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { enrollCourse } from "../service/courseApi";

const initialState = { 
    courseItem: [], 
    enrollmentLoading: false, 
    enrollmentError: null, 
    enrollmentSuccess: false, 
    enrollmentData: null, 
};


export const enrollCourses = createAsyncThunk( "course/enrollCourses", 
    async (enrollmentData, { rejectWithValue }) => { 
        try {
             const response = await enrollCourse(enrollmentData); 
             if (!response?.success) { 
                return rejectWithValue( response?.message || "Enrollment failed" ); 
            }
             return response; 
            } catch (error) { 
                return rejectWithValue( errorText(error, "Enrollment failed") );
            } 
        });

const courseSlice = createSlice({ 
    name: "course", 
    initialState, 
    reducers: { clearEnrollmentState: (state) => {
         state.enrollmentLoading = false; 
         state.enrollmentError = null; 
         state.enrollmentSuccess = false; 
         state.enrollmentData = null; },
         }, 
         extraReducers: (builder) => { 
            builder .addCase(enrollCourses.pending, (state) => { 
                state.enrollmentLoading = true; 
                state.enrollmentError = null; 
                state.enrollmentSuccess = false; }
            ) .addCase(enrollCourses.fulfilled, (state, action) => { 
                state.enrollmentLoading = false; 
                state.enrollmentSuccess = true; 
                state.enrollmentError = null; 
                state.enrollmentData = action.payload?.data; 

                // Add the enrolled course to local Redux state 
                const enrolledCourse = action.payload?.data;
                if (enrolledCourse) { 
                    const existingCourse = state.courseItem.find( item => item.id === enrolledCourse.id ); 
                    if (!existingCourse) { state.courseItem.push(enrolledCourse); } 
                }}) 
                .addCase(enrollCourses.rejected, (state, action) => { 
                    state.enrollmentLoading = false; 
                    state.enrollmentSuccess = false; 
                    state.enrollmentError = action.payload || "Enrollment failed"; })
                    ; 
                }, 
            });

export const { clearEnrollmentState, } = courseSlice.actions;
export default courseSlice.reducer;