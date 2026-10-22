@echo off
"C:\\Program Files\\Java\\jdk-21\\bin\\java" ^
  --class-path ^
  "C:\\Users\\Arun\\.gradle\\caches\\modules-2\\files-2.1\\com.google.prefab\\cli\\2.1.0\\aa32fec809c44fa531f01dcfb739b5b3304d3050\\cli-2.1.0-all.jar" ^
  com.google.prefab.cli.AppKt ^
  --build-system ^
  cmake ^
  --platform ^
  android ^
  --abi ^
  arm64-v8a ^
  --os-version ^
  24 ^
  --stl ^
  c++_shared ^
  --ndk-version ^
  27 ^
  --output ^
  "C:\\Users\\Arun\\AppData\\Local\\Temp\\agp-prefab-staging8612033921509349150\\staged-cli-output" ^
  "C:\\Users\\Arun\\OneDrive\\Desktop\\vayuratha_mobile_app\\vayuratha-ecom\\android\\app\\build\\intermediates\\cxx\\refs\\react-native-reanimated\\6s3t6z5s" ^
  "C:\\Users\\Arun\\OneDrive\\Desktop\\vayuratha_mobile_app\\vayuratha-ecom\\android\\app\\build\\intermediates\\cxx\\refs\\react-native-worklets\\g212h4f6" ^
  "C:\\Users\\Arun\\.gradle\\caches\\9.3.1\\transforms\\d73dbafd10dd0e47b6105d90090437d8\\workspace\\transformed\\react-android-0.86.3-debug\\prefab" ^
  "C:\\Users\\Arun\\.gradle\\caches\\9.3.1\\transforms\\96a24aa8a0d3f24e4cea7ee6e4d426c0\\workspace\\transformed\\hermes-android-250829098.0.17-debug\\prefab" ^
  "C:\\Users\\Arun\\.gradle\\caches\\9.3.1\\transforms\\067e6fc4b5d2e9be31768abf4b39ac64\\workspace\\transformed\\fbjni-0.7.0\\prefab"
