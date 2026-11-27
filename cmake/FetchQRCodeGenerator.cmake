include(FetchContent)

FetchContent_Declare(
  qrcodegen
  GIT_REPOSITORY https://github.com/LepetitPortfolio/QRCodeGenerator.git
  GIT_TAG        main
)

FetchContent_MakeAvailable(qrcodegen)