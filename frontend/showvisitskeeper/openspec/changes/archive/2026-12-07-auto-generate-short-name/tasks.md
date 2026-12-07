# Tasks

## 1. Name transformation

- [x] 1.1 Добавить `toLower`, `removeWhitespacesAndPunctuation`, `shortNameFromFullName` — verify with `npx vitest run src/ItemEditorDialogDefaults.test.jsx`
- [x] 1.2 Применить `shortName = removeWhitespacesAndPunctuation(toLower(fullName))`, удаляя пробельные символы и знаки пунктуации — verify with `npx vitest run src/ItemEditorDialogDefaults.test.jsx`

## 2. Editor behavior

- [x] 2.1 На `fullName onBlur` заполнять пустой `shortName`, если пользователь его не задал — verify with `npx vitest run src/ItemEditorDialogDefaults.test.jsx`
- [x] 2.2 Поддержать формы создания и редактирования — verify with `npx vitest run src/ItemEditorDialogDefaults.test.jsx`
- [x] 2.3 Не перезаписывать непустой `shortName`, заданный пользователем или загруженный с backend — verify with `npx vitest run src/ItemEditorDialogDefaults.test.jsx`

## 3. Verification

- [x] 3.1 `npm test`
- [x] 3.2 `npm run build`
- [x] 3.3 `npx -y @fission-ai/openspec@latest validate --all`
