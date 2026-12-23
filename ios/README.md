# Riverblade לאייפון

מעטפת קטנה שמריצה את המשחק כאפליקציה, מקבצים שנמצאים בתוכה. לא צריך Node, CocoaPods או כל התקנה חוץ מ-Xcode (15 ומעלה).

## הרצה על האייפון

1. בטרמינל במק:
   ```
   git clone https://github.com/Ld2000king/ninjahump.git
   cd ninjahump
   git checkout claude/ecstatic-gates-jppxzw
   open ios/Riverblade.xcodeproj
   ```
   (השורה של `checkout` נחוצה רק עד שהתיקייה `ios` תהיה ב-`main`.)
2. ב-Xcode: ‏Settings ← Accounts, ולהוסיף את ה-Apple ID.
3. ללחוץ על Riverblade למעלה בצד שמאל, ואז Signing & Capabilities, ולבחור את עצמך ב-Team.
   אם כתוב שה-Bundle Identifier תפוס, לשנות אותו לשם אחר משלך.
4. לחבר את האייפון בכבל, לבחור אותו ברשימה למעלה וללחוץ ▶️.
5. בפעם הראשונה באייפון: הגדרות ← פרטיות ואבטחה ← מצב מפתח, להפעיל ולאתחל.
   אחר כך הגדרות ← כללי ← VPN וניהול מכשיר, ולאשר את המפתח.

## עדכון המשחק

בכל לחיצה על ▶️ הסקריפט `copy-game.sh` מעתיק את המשחק העדכני מהריפו. אין מה לסנכרן ביד.

## לפני העלאה לחנות

- **Bundle Identifier:** אחרי ההעלאה הראשונה אי אפשר לשנות אותו.
- **גרסה:** בכל העלאה להגדיל את Build, ובכל גרסה חדשה גם את Version.
- **הכתובת `riverblade://game` ב-`App.swift`:** לא לשנות. ההתקדמות של השחקנים שמורה תחתיה.
- **three.js:** עותק של גרסה 0.170.0 נמצא ב-`ios/three`. אם מעדכנים גרסה באתר, לעדכן גם שם ואת `copy-game.sh`.
