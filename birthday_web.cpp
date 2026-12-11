#include <cstdlib>
#include <ctime>
#include <emscripten/emscripten.h>

// The browser calls these exported C++ functions through WebAssembly.
// Prize selection and the red-envelope amount are generated in C++.
namespace {
    bool spinning = false;
    bool initialized = false;

    void ensureInitialized() {
        if (!initialized) {
            const unsigned seed =
                static_cast<unsigned>(std::time(nullptr)) ^
                static_cast<unsigned>(emscripten_get_now() * 1000.0);
            std::srand(seed);
            initialized = true;
        }
    }

    const char* prizeTitles[4] = {
        "一等奖：帮忙卡",
        "二等奖：咨询卡",
        "三等奖：神秘红包",
        "终极大奖"
    };

    const char* prizeDescriptions[4] = {
        "不超过15分钟帮忙，仅限持卡人醒着时使用；签署人：DMT",
        "免费找持卡人咨询问题（难度最好在我能力范围内，否则我就得借助AI了；回答时长不超过三分钟，研究时长不超过10分钟）。签署人：DMT",
        "随机获得人民币1至25元",
        "100日元"
    };
}

extern "C" {
    EMSCRIPTEN_KEEPALIVE
    void lottery_initialize() {
        ensureInitialized();
        spinning = false;
    }

    EMSCRIPTEN_KEEPALIVE
    void lottery_start() {
        ensureInitialized();
        spinning = true;
    }

    // Returns 0, 1, 2, or 3; returns -1 if the wheel was not spinning.
    EMSCRIPTEN_KEEPALIVE
    int lottery_stop() {
        ensureInitialized();
        if (!spinning) return -1;
        spinning = false;
        return std::rand() % 4;
    }

    // Third prize: a random integer from 1 to 25 RMB.
    EMSCRIPTEN_KEEPALIVE
    int lottery_red_packet() {
        ensureInitialized();
        return (std::rand() % 25) + 1;
    }

    EMSCRIPTEN_KEEPALIVE
    const char* lottery_prize_title(int index) {
        if (index < 0 || index >= 4) return "";
        return prizeTitles[index];
    }

    EMSCRIPTEN_KEEPALIVE
    const char* lottery_prize_description(int index) {
        if (index < 0 || index >= 4) return "";
        return prizeDescriptions[index];
    }
}
