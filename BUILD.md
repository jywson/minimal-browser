# Инструкция по сборке приложения

## Шаг 1: Подготовка иконок

### Вариант 1: Использование готовых иконок

1. Создайте папку `build/` в корне проекта (если её нет)
2. Поместите иконки в папку `build/`:
   - `icon.ico` - для Windows (256x256 или больше, с несколькими размерами)
   - `icon.icns` - для macOS (1024x1024 или больше)

### Вариант 2: Создание иконок из PNG

1. Создайте PNG иконку размером 1024x1024 пикселей
2. Конвертируйте в нужные форматы:
   - **Windows (.ico):** https://convertio.co/png-ico/
   - **macOS (.icns):** https://cloudconvert.com/png-to-icns
3. Сохраните файлы в папку `build/`

## Шаг 2: Установка зависимостей

```bash
npm install
```

Это установит:
- Electron
- electron-builder (для сборки)

## Шаг 3: Сборка приложения

### Сборка для Windows

```bash
npm run build:win
```

Результат:
- `dist/Minimal Browser-1.0.0-x64.exe` - установщик NSIS
- `dist/Minimal Browser-1.0.0-x64-portable.exe` - portable версия

### Сборка для macOS

```bash
npm run build:mac
```

Результат:
- `dist/Minimal Browser-1.0.0-x64.dmg` - установщик для Intel Mac
- `dist/Minimal Browser-1.0.0-arm64.dmg` - установщик для Apple Silicon
- `dist/Minimal Browser-1.0.0-x64.zip` - архив для Intel Mac
- `dist/Minimal Browser-1.0.0-arm64.zip` - архив для Apple Silicon

### Сборка для всех платформ

```bash
npm run build:all
```

### Общая сборка (автоматически определит платформу)

```bash
npm run build
```

## Шаг 4: Результаты сборки

Все собранные файлы будут находиться в папке `dist/`

## Примечания

- Для сборки под macOS нужна macOS система
- Для сборки под Windows нужна Windows система
- Можно собирать для других платформ через CI/CD (GitHub Actions, etc.)
