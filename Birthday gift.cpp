#include <bits/stdc++.h>
#include <windows.h>
#include <conio.h>
using namespace std;

void setcolor(int color){
    SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), color);
}

void moveCursor(short x, short y){
    COORD pos = {x, y};
    SetConsoleCursorPosition(GetStdHandle(STD_OUTPUT_HANDLE), pos);
}

string prize[4] = {
    "一等奖：帮忙卡",
    "二等奖：咨询卡",
    "三等奖：神秘红包",
    "终极大奖"
};

string prizeDescription[4] = {
    "不超过15分钟帮忙，仅限持卡人醒着时使用；签署人：DMT",
    "免费找持卡人咨询问题",
    "随机获得人民币1至25元",
    "100日元"
};

// 第一部分：保留原来的生日蛋糕图案
void showBirthdayCake(){
    system("cls");
    setcolor(6);
    cout << "\n            i   i   i   i   i   i" << endl;
    setcolor(15);
    cout << "            |---|---|---|---|---|" << endl;
    setcolor(14);
    cout << "       |----|-------------------|---|" << endl;
    setcolor(6);
    cout << "       |^^^^^^^^^^^^^^^^^^^^^^^^^^^^|" << endl;
    cout << "       |        HAPPY BIRTHDAY      |" << endl;
    cout << "       |----------------------------|" << endl;
    setcolor(14);
    cout << "\n       祝DDP生日快乐！愿你每天开心、健康顺利，" << endl;
    setcolor(7);
    cout << "\n       按 Enter 键，进入幸运大转盘……";
    cin.get();
}


void slot(int n, int color) {
    setcolor(color);
    cout << "[" << n + 1 << "]";
    setcolor(7);
}

// 转盘页面：只显示四个数字，不显示奖项列表
void drawWheel(const int a[]) {
    moveCursor(0, 0);

    setcolor(14);
    cout << "             LUCKY WHEEL\n";
    cout << "                  V\n\n";

    cout << "                 ";
    slot(a[0], 14);
    cout << "\n\n";

    cout << "       ";
    slot(a[3], 12);
    cout << "                  ";
    slot(a[1], 12);
    cout << "\n\n";

    cout << "                 ";
    slot(a[2], 14);
    cout << "\n\n";

    setcolor(14);
    cout << "          按 C 键停止转盘          \n";
    cout << "          奖项有一等奖、二等奖、三等奖和终极大奖       \n";
    cout.flush();
}

// 检测 C 键
bool waitForStop(int milliseconds) {
    int elapsed = 0;

    while (elapsed < milliseconds) {
        if (_kbhit()) {
            int key = _getch();

            if (key == 'c' || key == 'C') {
                return true;
            }
        }

        Sleep(10);
        elapsed += 10;
    }

    return false;
}

// 终极大奖揭晓
void showGrandPrizeReveal() {
    HANDLE hConsole = GetStdHandle(STD_OUTPUT_HANDLE);

    CONSOLE_FONT_INFOEX oldFont;
    oldFont.cbSize = sizeof(CONSOLE_FONT_INFOEX);

    bool fontSaved =
        GetCurrentConsoleFontEx(hConsole, FALSE, &oldFont);

    system("cls");

    setcolor(14);
    cout << "\n\n             ★★★ 终极大奖 ★★★\n\n";

    setcolor(12);
    cout << "                    100(hold on)\n";
    cout.flush();

    Sleep(3000);

    if (fontSaved) {
        CONSOLE_FONT_INFOEX bigFont = oldFont;

        // 字体宽度和高度放大3倍
        bigFont.dwFontSize.X =
            (SHORT)(oldFont.dwFontSize.X * 10);

        bigFont.dwFontSize.Y =
            (SHORT)(oldFont.dwFontSize.Y * 10);

        SetCurrentConsoleFontEx(
            hConsole, FALSE, &bigFont
        );
    }

    system("cls");

    setcolor(10);
    cout << "\n\n\n";
    cout << "             100日元\n";
    cout.flush();

    Sleep(3000);

    // 恢复原字体
    if (fontSaved) {
        SetCurrentConsoleFontEx(
            hConsole, FALSE, &oldFont
        );
    }
}

// 显示中奖结果
void showResult(int winner) {
    system("cls");

    setcolor(14);
    cout << "\n       ★★★★★ CONGRATULATIONS ★★★★★\n\n";

    if (winner == 0) {
        setcolor(12);
        cout << "             一等奖：帮忙卡\n\n";

        setcolor(10);
        cout << "     不超过15分钟帮忙，仅限持卡人醒着时使用\n";
        cout << "                签署人：DMT\n";
    }
    else if (winner == 1) {
        setcolor(12);
        cout << "             二等奖：咨询卡\n\n";

        setcolor(10);
        cout << "             免费找我咨询问题（难度最好在我能力范围内，否则我就得借助AI了，另外回答时长不超三分钟，研究时长不超10分钟）\n";
        cout<< "              签署人：DMT<<endl" ;
    }
    else if (winner == 2) {
        int money = rand() % 25 + 1;

        setcolor(12);
        cout << "             三等奖：神秘红包\n\n";

        setcolor(10);
        cout << "          恭喜获得人民币 "
             << money << " 元！\n";
    }
    else if (winner == 3) {
        showGrandPrizeReveal();

        system("cls");

        setcolor(14);
        cout << "\n       ★★★★★ CONGRATULATIONS ★★★★★\n\n";

        setcolor(10);
        cout << "             终极大奖：100日元\n";
    }

    setcolor(7);
    cout << "\n输入 Q 退出程序\n";
}

int main() {
    system("color 07");

    SetConsoleTitleA("Birthday and Lucky Wheel");

    srand((unsigned)time(NULL));

    // 显示生日蛋糕
    showBirthdayCake();

    int a[4] = {0, 1, 2, 3};

    while (true) {
        system("cls");

        setcolor(14);
        cout << "\n       ★ LUCKY DRAW SYSTEM ★\n\n";

        setcolor(6);
        cout << "       按 Enter 键开始转盘\n";
        cout << "       输入 Q 退出程序\n\n";

        setcolor(7);

        string command;
        getline(cin, command);

        if (command == "q" || command == "Q") {
            break;
        }

        system("cls");
        drawWheel(a);

        // 持续快速旋转，直到按下 C
        while (true) {
            int temp = a[3];

            for (int j = 3; j > 0; j--) {
                a[j] = a[j - 1];
            }

            a[0] = temp;

            drawWheel(a);

            // 25毫秒一格
            if (waitForStop(25)) {
                break;
            }
        }

        // 顶部指针对应的中奖奖项
        int winner = a[0];

        // 显示中奖结果
        showResult(winner);

        getline(cin, command);

        
            break;
        
    }

    system("cls");

    setcolor(14);
    cout << "\n       THANK YOU FOR PLAYING!\n";

    setcolor(7);

    return 0;
}
