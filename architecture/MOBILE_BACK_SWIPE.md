# Mobile back gesture on fullscreen dialogs and drawers

Investigation H2 / A11 of the Bootstrap v6 migration, 2026-12-23, at `378ec1035` with Bootstrap 6.0.0-alpha.2. No code changed.

## Answer

| Where                                      | System back while a modal `BDialog` / `BDrawer` is open                                                                                          | Evidence                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Chrome for Android 126+                    | **Closes the overlay.** Page stays                                                                                                               | Chromium source, Chrome docs [1][2][3]            |
| Installed web app, Chrome for Android      | **Closes the overlay**, same code as a tab                                                                                                       | Chromium source [3]                               |
| Firefox for Android 149+                   | **Closes the overlay**, if the tab has a page to go back to. Without one, the source skips the overlay and goes on to Firefox's last-tab handler | Bug 1966467, release notes, Firefox source [4][5] |
| Older Android versions of both             | Navigates back                                                                                                                                   | Inferred from the versions above                  |
| Safari on iOS, any version, including 27.3 | **Navigates back.** The edge swipe is not a close request                                                                                        | WebKit source, spec authors' notes [6][7]         |
| Installed web app, iOS                     | **Navigates back** if there is history; otherwise there is nothing to go back to                                                                 | Inferred: same WebKit view                        |
| Chrome and Firefox on iOS                  | As Safari where they use WebKit                                                                                                                  | Inferred                                          |

**No system gesture was tested.** This computer has no phone or Android emulator. What was tested is how our components answer a close request, in desktop Chromium 159 and Firefox 149 (see [Tests](#tests)).

**Recommendation: add nothing.** Our overlays are native modal `<dialog>` elements, so Android already does what users expect. iOS offers no event to hook into, and the history workaround costs more than it gives. Two things need attention: `keyboard=false` on Android (question 1) and a `touchcancel` bug to fix with A11.

## How it works

- HTML defines a **close request**: <kbd>Esc</kbd> on desktop, the back button or gesture on Android, an assistive technology's dismiss gesture. If a **close watcher** is active it gets the request; otherwise the browser may navigate back [1].
- A `<dialog>` gets a close watcher when it opens. `CloseWatcher` is the script version for elements that are not dialogs.
- `closedby="none"` disables the dialog's watcher. The request then counts as unhandled, so **Android back navigates**.
- On Android back there is no `keydown`, only `cancel` on the dialog.
- **A page can't refuse forever.** `cancel` is cancelable only if the user tapped or typed on the page since the last refusal. Otherwise the browser closes the dialog regardless. This stops pages from trapping the user.
- Overlays opened without a tap in between can share one group, and one back press closes the whole group.

Support, from MDN's compatibility data: `CloseWatcher` in Chrome 126, Firefox 149, Safari 27.3; `closedby` in Chrome 134, Firefox 141, Safari 27.3.

**Safari 27.3 looks like it changes this, but does not.** It was released on 2026-12-14 with "close watchers and the closedby attribute". In WebKit's source, `processCloseWatchers()` is called from the <kbd>Esc</kbd> key handler, and the iOS swipe controller (`ViewGestureControllerIOS.mm`) has no reference to close watchers: it moves through the back/forward list. I checked those files, not all of WebKit. The spec authors also expected iOS to send close requests only for keyboards and assistive technology [7].

## Bootstrap 6.0.0-alpha.2

- `dialog-base.ts:261` sets `closedby` to `closerequest` for a modal overlay with `keyboard: true`, otherwise `none`.
- `dialog-base.ts:433` always prevents `cancel`, then calls `hide()`, or bounces when `keyboard` is off.
- The only History API call in its source is in scrollspy, and it never uses `CloseWatcher`.

So Bootstrap has the same behavior as the table: Android closes, iOS navigates, and `keyboard: false` navigates on both.

## Our code today

`useDialogBase` copies that design (`closedByFor` at line 142, the `cancel` listener at line 316). `BDialog` and `BDrawer` are its only users.

| Case                                                             | What a close request does                                                               | On Android that means                   |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------- |
| Default                                                          | `cancel` → `hide` (trigger `esc`) → `hidden`, with the exit transition                  | Closes                                  |
| `hide` prevented, user tapped since the last refusal             | `hide-prevented`, stays open                                                            | Stays open                              |
| `hide` prevented, second back without a tap                      | `hide-prevented`, then the browser closes it: `hide` and `hidden` with trigger `native` | **Closes anyway**; `v-model` is in sync |
| `hide` prevented, opened by code with no user interaction at all | Same, already on the first back                                                         | **Closes anyway**                       |
| `keyboard=false`                                                 | Nothing: no event, no bounce                                                            | **Leaves the page**, overlay ignored    |
| Non-modal (`modal=false`; drawer with `scroll` and no backdrop)  | Nothing                                                                                 | **Leaves the page**                     |
| Second back during the exit transition                           | Closes at once; one `hidden`                                                            | Page stays                              |
| Dialog inside a dialog or drawer, each opened by a tap           | Only the top one closes                                                                 | One overlay per back                    |
| Two dialogs opened by code with no user interaction              | Both close                                                                              | One back closes both                    |

So a preventable `hide` holds **once per user interaction**, and the "no close" option doesn't hold: back skips the overlay and leaves the page. In a single-page app, an overlay outside the changing route stays open over the new page, because nothing in our code closes it on navigation.

## A11: swipe a fullscreen drawer like Bootstrap

Bootstrap has no fullscreen case, so it falls through to the `start` rule (`drawer.ts:269-272`): left, or right in RTL. Its CSS already fits: `.drawer-header` has `touch-action: pan-y pinch-zoom`, which leaves sideways swipes to the page. The drawer still slides out **downward** (`_drawer.scss:160`), so the finger and the animation will disagree, as in Bootstrap.

### Against the browser's edge swipe

| Swipe that starts at the screen edge | Android with gesture navigation              | iOS                                                               |
| ------------------------------------ | -------------------------------------------- | ----------------------------------------------------------------- |
| Right edge, moving left (LTR A11)    | It is "back": closes the drawer, same result | It is "forward": matters only if there is a page to go forward to |
| Left edge, moving right (RTL A11)    | It is "back": closes the drawer, same result | **It is "back": leaves the page**                                 |

- A swipe that starts away from the edge is ours in every browser. WebKit turns off iOS's swipe-from-anywhere recognizer for page navigation.
- RTL on iOS is the only real conflict. It already exists today for `start` drawers in RTL and `end` drawers in LTR.
- Blocking it needs a non-passive `touchstart` listener with `preventDefault()` near the edge. Reports on whether that works are mixed [8], and it takes away the user's back gesture. Not recommended.

### Bug to fix in the same PR

When the system takes over a gesture, the page gets `touchcancel`. VueUse's `useSwipe` treats `touchcancel` like `touchend`, so **an interrupted swipe of 40px or more hides the drawer**. Reproduced in Chromium for `start` and `end` drawers. Bootstrap ignores canceled gestures. On a phone, the drawer could close although the user aborted the back gesture, or close while the page also navigates.

### Changes, by file

| File                                                                     | Change                                                                                                                      |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| `packages/bootstrap-vue-next/src/components/BDrawer/BDrawer.vue:192-208` | Drop `'fullscreen'` from the `down` case so it uses the `start` rule; fix the comment; ignore `touchcancel` in `onSwipeEnd` |
| `packages/bootstrap-vue-next/src/components/BDrawer/drawer.spec.ts:394`  | `fullscreen` row: left; add fullscreen in RTL (right), fullscreen down does nothing, `touchcancel` does nothing             |
| `apps/docs/src/docs/components/drawer.md:24`                             | "Towards the edge the drawer came from" is no longer true for fullscreen; say left (right in RTL)                           |
| `apps/docs/src/docs/components/demo/DrawerPlacement.vue:9`               | Same sentence in the demo                                                                                                   |
| `architecture/BOOTSTRAP_V6_BREAKING_CHANGES.md:1012`                     | Correct the existing row. No new row: 1.x never had the swipe                                                               |

No prop, event, type or CSS changes. Without a header the swipe listens on the whole drawer, so a sideways scroll in the body can also dismiss it. That already applies to `start` and `end`, and would now include fullscreen.

## Options for iOS

| Option                                  | Android                                     | iOS                         | Risks                                                     |
| --------------------------------------- | ------------------------------------------- | --------------------------- | --------------------------------------------------------- |
| **Do nothing (recommended)**            | Works                                       | Navigates back              | None new. SSR and vue-router untouched. Same as Bootstrap |
| Our own `CloseWatcher`                  | No gain: `<dialog>` already has one         | No effect on the edge swipe | A second watcher per overlay, with extra grouping cases   |
| History entry per overlay (`pushState`) | Duplicates native handling, needs detection | Could close the overlay     | See below                                                 |

Why not history entries in the library:

- **vue-router:** it owns `history.state` and handles every `popstate`. Our extra entry would need its state preserved, and going back over it can run guards.
- **Closing any other way** must remove the entry with `history.back()`, which is asynchronous and races with a `router.push()` made on close.
- **Navigating while open** leaves a dead entry, so a later back appears to do nothing.
- **WebKit skips entries added without a user interaction** on a swipe [9], so it fails for overlays opened by code.
- **SSR:** no server problem if it runs only after opening, but an overlay open on load would add an entry during hydration.
- `popstate` doesn't say whether the user went back or forward, or by how many entries [2].

An app that needs this can use a vue-router leave guard that closes the overlay and cancels the navigation. It covers in-app navigation only, not leaving the site. I did not test it.

## Tests

A page built from this branch's `BDialog` and `BDrawer`, driven by Playwright in **desktop** Chromium 159.0.8154.6 and Firefox 149.0. Both browsers gave the same results.

- **Close request:** <kbd>Esc</kbd> with the `keydown` hidden from our listeners, so only the browser's close watcher acts. The spec sends Android back down that same path, without a `keydown`. This proves our handling, not that a phone sends the request.
- **"Leaves the page"** in the table is inferred: the test shows that no overlay took the request, and the browser sources show that back then navigates.
- **Swipes:** Chromium only, touch emulation. Fullscreen down closes and left does nothing today; `start` left and `bottom` down close; `start` and `end` also close on `touchcancel`.

Still to check on real devices: Android back with gesture navigation in Chrome and Firefox (also in a tab without history), `keyboard=false` on Android, and the iOS edge swipe in Safari 27.3 and an installed app.

## Questions for the maintainer

1. **With `keyboard=false` (the overlay must not close on Esc), Android back leaves the page and unsaved input can be lost. Keep it?** Bootstrap does the same. The alternative is `closedby="closerequest"` with a refusal in `cancel`: the first back bounces, but a second back without a tap closes the overlay despite `keyboard=false`. _Recommendation: keep Bootstrap's behavior and document it._
2. **On iPhones, swiping back while a fullscreen overlay is open leaves the page. Accept that?** No browser event exists for it, and faking history entries conflicts with vue-router. _Recommendation: accept it, and mention the limitation in the docs._
3. **A swipe that the system interrupts (`touchcancel`) hides a drawer today; Bootstrap ignores it. Fix it in the A11 PR, for all placements?** _Recommendation: yes. It is a one-line check in the same handler._
4. **Should the docs say that preventing `hide` can't hold an overlay open forever?** Browsers close it on the second close request without a tap in between. _Recommendation: yes, one sentence on the dialog and drawer pages._

## Sources

Read on 2026-12-23; browser sources from their `main` branches.

1. [HTML: close requests and close watchers](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers)
2. [WICG close-watcher explainer](https://github.com/WICG/close-watcher/blob/main/README.md), [Chrome intent to ship](https://groups.google.com/a/chromium.org/g/blink-dev/c/jM5au7yYzHM), [New in Chrome 126](https://developer.chrome.com/blog/new-in-chrome-126)
3. Chromium: [`CloseListenerManager.java`](https://github.com/chromium/chromium/blob/main/chrome/browser/back_press/android/java/src/org/chromium/chrome/browser/back_press/CloseListenerManager.java), [`BackPressHandler.java`](https://github.com/chromium/chromium/blob/main/components/browser_ui/widget/android/java/src/org/chromium/components/browser_ui/widget/gesture/BackPressHandler.java) (`CLOSE_WATCHER` runs before `TAB_HISTORY`). `ChromeActivity` registers it, and the installed-app `WebappActivity` inherits from that class
4. [Bug 1966467](https://bugzilla.mozilla.org/show_bug.cgi?id=1966467), [Bug 1966073](https://bugzilla.mozilla.org/show_bug.cgi?id=1966073), [Firefox for Android 149 release notes](https://www.firefox.com/en-US/firefox/android/149.0/releasenotes/). One commenter on the first bug saw it only in 150; another confirmed it in Firefox Focus 149.0.2
5. Firefox: [`SessionFeature.kt`](https://github.com/mozilla-firefox/firefox/blob/main/mobile/android/android-components/components/feature/session/src/main/java/mozilla/components/feature/session/SessionFeature.kt) (`onBackPressed` asks the page only when `canGoBack` is true), [`BaseBrowserFragment.kt`](https://github.com/mozilla-firefox/firefox/blob/main/mobile/android/fenix/app/src/main/java/org/mozilla/fenix/browser/BaseBrowserFragment.kt)
6. [Safari 27.3 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes); WebKit: [`EventHandler.cpp`](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/page/EventHandler.cpp), [`ViewGestureControllerIOS.mm`](https://github.com/WebKit/WebKit/blob/main/Source/WebKit/UIProcess/ios/ViewGestureControllerIOS.mm)
7. [Close watchers: platform implementation notes](https://github.com/WICG/close-watcher/blob/main/platform-implementation-notes.md), [WebKit standards position 215](https://github.com/WebKit/standards-positions/issues/215)
8. [Blocking navigation gestures on iOS 13.4+](https://pqina.nl/blog/blocking-navigation-gestures-on-ios-13-4/) (says it works), [Ionic issue 22299](https://github.com/ionic-team/ionic-framework/issues/22299) (installed app; read only as a search result)
9. [WebKit bug 248303](https://bugs.webkit.org/show_bug.cgi?id=248303)
