if(NOT TARGET hermes-engine::hermesvm)
add_library(hermes-engine::hermesvm SHARED IMPORTED)
set_target_properties(hermes-engine::hermesvm PROPERTIES
    IMPORTED_LOCATION "C:/g/caches/9.3.1/transforms/93017b018e418af5a48fcd1f3aa8b4df/workspace/transformed/hermes-android-250829098.0.17-release/prefab/modules/hermesvm/libs/android.arm64-v8a/libhermesvm.so"
    INTERFACE_INCLUDE_DIRECTORIES "C:/g/caches/9.3.1/transforms/93017b018e418af5a48fcd1f3aa8b4df/workspace/transformed/hermes-android-250829098.0.17-release/prefab/modules/hermesvm/include"
    INTERFACE_LINK_LIBRARIES ""
)
endif()

