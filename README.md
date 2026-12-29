# QueueLess Market

A React Native (Expo) app for ordering from food market stalls and collecting when the order is ready.
Project 10, by Obiorah Augustine.

## Run it

You need Node.js 22.7 or later.

```
npm install
npx expo start
```

- **On an Android phone:** install Expo Go (a version that supports SDK 58) and scan the QR code. The phone and computer must be on the same Wi-Fi.
- **In a browser:** press `w`.

```
npm test        # 40 tests of the rules
npm run lint    # code checks
```

## Demo accounts

All people and numbers are made up. Tap an account on the sign-in page to fill in the form.

| Name | Role | Phone | PIN |
| --- | --- | --- | --- |
| Tola Sample | Customer, has order #1001 | 08000000001 | 1111 |
| Musa Sample | Customer, no orders | 08000000002 | 2222 |
| Green Basket Owner | Vendor, has order #1001 to answer | 08000000003 | 3333 |
| Iya Pot Owner | Vendor | 08000000004 | 4444 |
| Corner Store Owner | Vendor, stall is closed | 08000000005 | 5555 |

Order #1001 has a 15-minute limit from the first time the app opens. To start again: Account > Demo tools > Reset sample data.

## Show the main scenario

1. Reset the sample data, then sign in as **Green Basket Owner** and open order #1001.
2. Mark **Yam** as not available and offer **Sweet potato**. Mark **Ugu leaves** as not available. Send the changes.
3. Sign in as **Tola Sample** and open the order. Accept or decline, and watch the total change.
4. To show what silence does: before replying, go to Account > Demo tools and skip 5 minutes twice.

## What is real and what is simulated

| Real | Simulated |
| --- | --- |
| Order rules, totals, deadlines and permissions | The market server: all accounts share this phone's storage |
| Form validation and role-based screens | Going offline, and skipping time (Demo tools) |
| Saving data on the phone with AsyncStorage | A 0.4 second network delay |
| Saving offline orders and sending them once | Sign-in: PINs are stored as plain text |

## Technology choices

- **Expo and Expo Router**: one codebase, and each file in `src/app` is a page. `Stack.Protected` removes pages a role may not open.
- **React Context**: one shared store is enough for an app this size.
- **AsyncStorage**: all data is small and is saved as one JSON text.
- **Drawings inside the app, not photos**: `src/logic/pictures.js` picks one from the item's name, so vendors upload nothing and customers download nothing. An item it does not know gets a basket or a pot.
- **Node's built-in test runner**: the rules are plain JavaScript, so no test library is needed.

## Where things are

```
src/logic       the rules (start with orderRules.js)
src/context     the store, saving, and the simulated server
src/app         the pages
src/components  shared pieces of screen
src/data        sample data
assets/food     the food drawings
tests           rule tests
docs            SRS, costs, test report, logs, diagrams, screenshots
```

## Known limitations

- Two phones cannot exchange orders until a hosted backend is added (planned in the SRS).
- No push notifications. Tab counts and countdowns show only while the app is open.
- Tested in Chrome at phone size, not yet on a physical Android phone.
- Deadlines rely on the phone's clock. The live version must use the server's.
- The app takes no payments and gives no refunds.
