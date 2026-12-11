//go:build darwin

#import <Cocoa/Cocoa.h>
#import <QuartzCore/QuartzCore.h>
#include <stdlib.h>
#include <string.h>
#include "hud_darwin.h"

// Ham callback Go (export tu hud_darwin.go)
extern void qlcOnBatDau(void);
extern void qlcOnTamDung(void);
extern void qlcOnMayNguHoacKhoa(void);

static NSString *qlcDinhDangGiay(int s) {
    if (s < 0) s = 0;
    int h = s / 3600;
    int m = (s % 3600) / 60;
    int g = s % 60;
    if (h > 0) {
        return [NSString stringWithFormat:@"%d:%02d:%02d", h, m, g];
    }
    return [NSString stringWithFormat:@"%02d:%02d", m, g];
}

// View nhan click ngay lap tuc ngay ca khi cua so khong active (NonactivatingPanel).
@interface QLCHUDView : NSView
@end

@implementation QLCHUDView
- (BOOL)acceptsFirstMouse:(NSEvent *)event {
    (void)event;
    return YES;
}
@end

// Nut bam trong NonactivatingPanel khong cuop focus game/trinh duyet.
@interface QLCHUDButton : NSButton
@end

@implementation QLCHUDButton
- (BOOL)acceptsFirstMouse:(NSEvent *)event {
    (void)event;
    return YES;
}
@end

@interface QLCAppController : NSObject <NSApplicationDelegate> {
    NSStatusItem *_statusItem;
    NSMenu *_menu;
    NSMenuItem *_itemInfo;
    NSMenuItem *_itemKhoa;
    NSMenuItem *_itemAction;
    NSMenuItem *_itemLoi;

    NSPanel *_hudPanel;
    QLCHUDView *_hudBg;
    NSTextField *_hudTimeLabel;
    NSTextField *_hudWarnLabel;
    QLCHUDButton *_hudStopBtn;
    BOOL _hudUserMoved;
    BOOL _dangChoiHienTai;
}
- (void)capNhatBat:(BOOL)bat dangChoi:(BOOL)dangChoi dangKhoa:(BOOL)dangKhoa giayCon:(int)giayCon phutNgay:(int)phutNgay tranPhut:(int)tranPhut loi:(NSString *)loi;
@end

static QLCAppController *gController = nil;

@implementation QLCAppController

- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    (void)notification;
    [self taoMenuBar];
    [self taoFloatingHUD];
    [self dangKySuKienNguVaKhoa];
}

- (void)taoMenuBar {
    _statusItem = [[[NSStatusBar systemStatusBar] statusItemWithLength:NSVariableStatusItemLength] retain];
    _statusItem.visible = NO;
    if (_statusItem.button) {
        _statusItem.button.font = [NSFont monospacedDigitSystemFontOfSize:13 weight:NSFontWeightMedium];
        _statusItem.button.title = @"🎮 00:00";
    }

    _menu = [[NSMenu alloc] initWithTitle:@"Quỹ phút chơi"];
    [_menu setAutoenablesItems:NO];

    _itemInfo = [[NSMenuItem alloc] initWithTitle:@"Quỹ chơi: 00:00" action:nil keyEquivalent:@""];
    _itemInfo.enabled = NO;
    [_menu addItem:_itemInfo];

    _itemKhoa = [[NSMenuItem alloc] initWithTitle:@"🔒 Đang giờ khoá màn hình" action:nil keyEquivalent:@""];
    _itemKhoa.enabled = NO;
    _itemKhoa.hidden = YES;
    [_menu addItem:_itemKhoa];

    [_menu addItem:[NSMenuItem separatorItem]];

    _itemAction = [[NSMenuItem alloc] initWithTitle:@"▶ Bắt đầu chơi" action:@selector(onMenuAction:) keyEquivalent:@""];
    _itemAction.target = self;
    _itemAction.enabled = NO;
    [_menu addItem:_itemAction];

    _itemLoi = [[NSMenuItem alloc] initWithTitle:@"" action:nil keyEquivalent:@""];
    _itemLoi.enabled = NO;
    _itemLoi.hidden = YES;
    [_menu addItem:_itemLoi];

    _statusItem.menu = _menu;
}

- (void)taoFloatingHUD {
    NSRect frame = NSMakeRect(0, 0, 212, 46);
    _hudPanel = [[NSPanel alloc] initWithContentRect:frame
                                           styleMask:(NSWindowStyleMaskBorderless | NSWindowStyleMaskNonactivatingPanel)
                                             backing:NSBackingStoreBuffered
                                               defer:NO];
    [_hudPanel setLevel:NSFloatingWindowLevel];
    [_hudPanel setCollectionBehavior:(NSWindowCollectionBehaviorCanJoinAllSpaces |
                                        NSWindowCollectionBehaviorFullScreenAuxiliary |
                                        NSWindowCollectionBehaviorStationary)];
    [_hudPanel setHidesOnDeactivate:NO];
    [_hudPanel setBecomesKeyOnlyIfNeeded:YES];
    [_hudPanel setOpaque:NO];
    [_hudPanel setBackgroundColor:[NSColor clearColor]];
    [_hudPanel setHasShadow:YES];
    [_hudPanel setMovableByWindowBackground:YES];

    _hudBg = [[QLCHUDView alloc] initWithFrame:NSMakeRect(0, 0, frame.size.width, frame.size.height)];
    _hudBg.wantsLayer = YES;
    _hudBg.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    _hudBg.layer.cornerRadius = 14.0;
    _hudBg.layer.borderWidth = 1.5;
    _hudBg.layer.masksToBounds = YES;

    _hudTimeLabel = [[NSTextField alloc] initWithFrame:NSMakeRect(12, 11, 116, 24)];
    _hudTimeLabel.bezeled = NO;
    _hudTimeLabel.drawsBackground = NO;
    _hudTimeLabel.editable = NO;
    _hudTimeLabel.selectable = NO;
    _hudTimeLabel.textColor = [NSColor whiteColor];
    _hudTimeLabel.font = [NSFont monospacedDigitSystemFontOfSize:17 weight:NSFontWeightBold];
    _hudTimeLabel.stringValue = @"🎮 00:00";
    [_hudBg addSubview:_hudTimeLabel];

    _hudWarnLabel = [[NSTextField alloc] initWithFrame:NSMakeRect(14, 5, 130, 15)];
    _hudWarnLabel.bezeled = NO;
    _hudWarnLabel.drawsBackground = NO;
    _hudWarnLabel.editable = NO;
    _hudWarnLabel.selectable = NO;
    _hudWarnLabel.textColor = [NSColor colorWithRed:1.0 green:0.93 blue:0.65 alpha:1.0];
    _hudWarnLabel.font = [NSFont systemFontOfSize:11 weight:NSFontWeightSemibold];
    _hudWarnLabel.stringValue = @"Sắp hết giờ!";
    _hudWarnLabel.hidden = YES;
    [_hudBg addSubview:_hudWarnLabel];

    _hudStopBtn = [[QLCHUDButton alloc] initWithFrame:NSMakeRect(136, 9, 64, 28)];
    _hudStopBtn.title = @"Dừng";
    _hudStopBtn.bordered = NO;
    _hudStopBtn.wantsLayer = YES;
    _hudStopBtn.layer.cornerRadius = 9.0;
    _hudStopBtn.layer.backgroundColor = [NSColor colorWithRed:0.86 green:0.24 blue:0.24 alpha:0.95].CGColor;
    _hudStopBtn.font = [NSFont systemFontOfSize:13 weight:NSFontWeightBold];
    NSMutableParagraphStyle *ps = [[[NSMutableParagraphStyle alloc] init] autorelease];
    ps.alignment = NSTextAlignmentCenter;
    _hudStopBtn.attributedTitle = [[[NSAttributedString alloc]
        initWithString:@"Dừng"
            attributes:@{
                NSForegroundColorAttributeName: [NSColor whiteColor],
                NSFontAttributeName: [NSFont systemFontOfSize:13 weight:NSFontWeightBold],
                NSParagraphStyleAttributeName: ps
            }] autorelease];
    _hudStopBtn.target = self;
    _hudStopBtn.action = @selector(onStopButton:);
    [_hudBg addSubview:_hudStopBtn];

    [_hudPanel setContentView:_hudBg];
    [self datViTriHUDMacDinh];

    [[NSNotificationCenter defaultCenter] addObserver:self
                                             selector:@selector(onPanelMoved:)
                                                 name:NSWindowDidMoveNotification
                                               object:_hudPanel];
}

- (void)onPanelMoved:(NSNotification *)n {
    (void)n;
    if ([_hudPanel isVisible]) {
        _hudUserMoved = YES;
    }
}

- (void)datViTriHUDMacDinh {
    NSScreen *scr = [NSScreen mainScreen];
    if (!scr) return;
    NSRect vf = scr.visibleFrame;
    NSRect pf = _hudPanel.frame;
    CGFloat x = vf.origin.x + vf.size.width - pf.size.width - 16.0;
    CGFloat y = vf.origin.y + vf.size.height - pf.size.height - 12.0;
    [_hudPanel setFrameOrigin:NSMakePoint(x, y)];
}

- (void)dangKySuKienNguVaKhoa {
    NSNotificationCenter *ws = [[NSWorkspace sharedWorkspace] notificationCenter];
    [ws addObserver:self selector:@selector(onSleepOrLock:) name:NSWorkspaceWillSleepNotification object:nil];
    [ws addObserver:self selector:@selector(onSleepOrLock:) name:NSWorkspaceScreensDidSleepNotification object:nil];
    [ws addObserver:self selector:@selector(onSleepOrLock:) name:NSWorkspaceSessionDidResignActiveNotification object:nil];

    NSDistributedNotificationCenter *dc = [NSDistributedNotificationCenter defaultCenter];
    [dc addObserver:self selector:@selector(onSleepOrLock:) name:@"com.apple.screenIsLocked" object:nil];
}

- (void)onSleepOrLock:(NSNotification *)n {
    (void)n;
    qlcOnMayNguHoacKhoa();
}

- (void)onMenuAction:(id)sender {
    (void)sender;
    if (_dangChoiHienTai) {
        qlcOnTamDung();
    } else {
        qlcOnBatDau();
    }
}

- (void)onStopButton:(id)sender {
    (void)sender;
    qlcOnTamDung();
}

- (void)capNhatBat:(BOOL)bat
          dangChoi:(BOOL)dangChoi
          dangKhoa:(BOOL)dangKhoa
           giayCon:(int)giayCon
          phutNgay:(int)phutNgay
          tranPhut:(int)tranPhut
               loi:(NSString *)loi {
    _dangChoiHienTai = (bat && dangChoi && giayCon > 0 && !dangKhoa);
    NSString *fmt = qlcDinhDangGiay(giayCon);

    if (!bat) {
        _statusItem.visible = NO;
        [_hudPanel orderOut:nil];
        return;
    }

    BOOL sapHet = (_dangChoiHienTai && giayCon <= 60);

    if (_dangChoiHienTai) {
        _statusItem.button.title = [NSString stringWithFormat:@"%@ %@", sapHet ? @"⚠" : @"▶", fmt];
        _itemInfo.title = [NSString stringWithFormat:@"Đang chơi — còn %@", fmt];
        _itemKhoa.hidden = YES;
        _itemAction.title = [NSString stringWithFormat:@"⏸ Tạm dừng (giữ lại %@)", fmt];
        _itemAction.enabled = YES;
    } else {
        _statusItem.button.title = [NSString stringWithFormat:@"🎮 %@", fmt];
        if (tranPhut > 0) {
            _itemInfo.title = [NSString stringWithFormat:@"Quỹ chơi: %@ (+%dp/ngày, trần %dp)", fmt, phutNgay, tranPhut];
        } else {
            _itemInfo.title = [NSString stringWithFormat:@"Quỹ chơi: %@ (+%dp/ngày)", fmt, phutNgay];
        }
        _itemKhoa.hidden = !dangKhoa;
        _itemAction.title = @"▶ Bắt đầu chơi";
        _itemAction.enabled = (giayCon > 0 && !dangKhoa);
    }
    if (!_statusItem.visible) {
        _statusItem.visible = YES;
    }

    if (loi && loi.length > 0) {
        _itemLoi.title = [NSString stringWithFormat:@"Lưu ý: %@", loi];
        _itemLoi.hidden = NO;
    } else {
        _itemLoi.hidden = YES;
    }

    // Floating HUD chi hien khi dang choi
    if (_dangChoiHienTai) {
        CGFloat targetW = sapHet ? 226.0 : 212.0;
        CGFloat targetH = sapHet ? 56.0 : 46.0;
        NSRect pf = _hudPanel.frame;
        BOOL doiKichThuoc = (fabs(pf.size.width - targetW) > 1.0 || fabs(pf.size.height - targetH) > 1.0);
        if (doiKichThuoc) {
            // Giu goc tren ben phai on dinh khi doi chieu cao
            CGFloat topY = pf.origin.y + pf.size.height;
            CGFloat rightX = pf.origin.x + pf.size.width;
            [_hudPanel setFrame:NSMakeRect(rightX - targetW, topY - targetH, targetW, targetH) display:YES];
        }
        if (![_hudPanel isVisible] && !_hudUserMoved) {
            [self datViTriHUDMacDinh];
        }

        _hudTimeLabel.stringValue = [NSString stringWithFormat:@"🎮 %@", fmt];
        if (sapHet) {
            _hudBg.layer.backgroundColor = [NSColor colorWithRed:0.78 green:0.19 blue:0.11 alpha:0.95].CGColor;
            _hudBg.layer.borderColor = [NSColor colorWithRed:1.0 green:0.74 blue:0.24 alpha:0.98].CGColor;
            _hudTimeLabel.frame = NSMakeRect(12, 23, 132, 24);
            _hudWarnLabel.hidden = NO;
            _hudWarnLabel.frame = NSMakeRect(14, 6, 132, 16);
            _hudStopBtn.frame = NSMakeRect(targetW - 76, 14, 64, 28);
            _hudStopBtn.layer.backgroundColor = [NSColor colorWithRed:0.15 green:0.15 blue:0.18 alpha:0.92].CGColor;
        } else {
            _hudBg.layer.backgroundColor = [NSColor colorWithRed:0.08 green:0.13 blue:0.18 alpha:0.90].CGColor;
            _hudBg.layer.borderColor = [NSColor colorWithRed:0.24 green:0.86 blue:0.52 alpha:0.65].CGColor;
            _hudTimeLabel.frame = NSMakeRect(12, 11, 120, 24);
            _hudWarnLabel.hidden = YES;
            _hudStopBtn.frame = NSMakeRect(targetW - 76, 9, 64, 28);
            _hudStopBtn.layer.backgroundColor = [NSColor colorWithRed:0.84 green:0.23 blue:0.23 alpha:0.95].CGColor;
        }
        if (![_hudPanel isVisible]) {
            [_hudPanel orderFrontRegardless];
        }
    } else {
        if ([_hudPanel isVisible]) {
            [_hudPanel orderOut:nil];
        }
        _hudUserMoved = NO;
    }
}

@end

void qlcChayUI(void) {
    @autoreleasepool {
        NSApplication *app = [NSApplication sharedApplication];
        [app setActivationPolicy:NSApplicationActivationPolicyAccessory];
        gController = [[QLCAppController alloc] init];
        [app setDelegate:gController];
        [app run];
    }
}

void qlcDungUI(void) {
    dispatch_async(dispatch_get_main_queue(), ^{
        [NSApp stop:nil];
        // Gui 1 su kien rong de [NSApp run] thoat ngay vong lap su kien ve Go cho defer don socket.
        NSEvent *ev = [NSEvent otherEventWithType:NSEventTypeApplicationDefined
                                         location:NSZeroPoint
                                    modifierFlags:0
                                        timestamp:0
                                     windowNumber:0
                                          context:nil
                                          subtype:0
                                            data1:0
                                            data2:0];
        if (ev) {
            [NSApp postEvent:ev atStart:YES];
        }
    });
}

void qlcCapNhatHUD(int bat, int dangChoi, int dangKhoa, int giayCon, int phutNgay, int tranPhut, const char *loi) {
    char *loiCopy = (loi && loi[0] != '\0') ? strdup(loi) : NULL;
    dispatch_async(dispatch_get_main_queue(), ^{
        @autoreleasepool {
            NSString *loiStr = loiCopy ? [NSString stringWithUTF8String:loiCopy] : nil;
            if (loiCopy) free(loiCopy);
            if (gController) {
                [gController capNhatBat:(bat != 0)
                               dangChoi:(dangChoi != 0)
                               dangKhoa:(dangKhoa != 0)
                                giayCon:giayCon
                               phutNgay:phutNgay
                               tranPhut:tranPhut
                                    loi:loiStr];
            }
        }
    });
}
