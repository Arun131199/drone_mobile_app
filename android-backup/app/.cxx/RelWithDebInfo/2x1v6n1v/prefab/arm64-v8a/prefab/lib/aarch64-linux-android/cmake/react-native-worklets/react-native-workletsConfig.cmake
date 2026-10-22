if(NOT TARGET react-native-worklets::worklets)
add_library(react-native-worklets::worklets SHARED IMPORTED)
set_target_properties(react-native-worklets::worklets PROPERTIES
    IMPORTED_LOCATION "C:/Users/Arun/OneDrive/Desktop/vayuratha_mobile_app/vayuratha-ecom/node_modules/react-native-worklets/android/build/intermediates/cxx/RelWithDebInfo/4f1e2d4k/obj/arm64-v8a/libworklets.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/Users/Arun/OneDrive/Desktop/vayuratha_mobile_app/vayuratha-ecom/node_modules/react-native-worklets/android/build/prefab-headers/worklets"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

