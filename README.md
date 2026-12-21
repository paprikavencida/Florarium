# Florarium

**Your personal digital media library.**

Florarium is a personal digital space designed to organize and manage images, videos, audio files, and documents in one place.

Inspired by botanical archives and classic desktop software, Florarium combines a clean interface with a simple file management experience.

## Overview

Florarium works as a digital garden where files can be stored, organized, explored, and grouped into collections.

The project is part of the **Chroma Flower** creative ecosystem.

## Features

- **File Management** — Upload and organize images, videos, audio files, and documents.
- **Folders** — Create, rename, and delete folders to organize files.
- **Collections** — Group files into custom collections.
- **Favorites** — Mark important files for quick access.
- **Search** — Find files by name.
- **Sorting and Filtering** — Browse files by category and date.
- **File Preview** — Preview supported media directly within the application.
- **Local Storage** — Save file information and media locally in the browser.
- **Storage Overview** — View storage usage organized by file category.

## Technology

Florarium is built using standard web technologies:

- HTML5
- CSS3
- JavaScript
- LocalStorage
- IndexedDB

The application runs directly in a web browser without requiring a backend server.

## Project Structure

```text
Florarium/
├── index.html
├── style.css
└── js/
    ├── data.js
    ├── components.js
    ├── screens.js
    ├── dialogs.js
    └── events.js
```

## Getting Started

1. Clone or download the repository.
2. Open the project folder.
3. Run `index.html` using a local web server.
4. Start uploading and organizing your files.

A local server is recommended for consistent browser behavior and storage access.

## Data Storage

Florarium uses browser-based storage:

- **LocalStorage** stores file metadata, folders, collections, and preferences.
- **IndexedDB** stores the uploaded file data.

Files remain stored locally in the browser and are not automatically synchronized between devices.

Clearing browser data may result in the loss of stored files and metadata. Consider keeping separate backups of important content.

## Visual Identity

Florarium uses a blue-inspired palette with warm neutral backgrounds, combining a botanical atmosphere with the visual language of classic desktop applications.

**Tagline:** Your personal digital garden.

## Chroma Flower

Florarium is part of the **Chroma Flower** creative ecosystem, a collection of projects focused on creative technology, software, music, and digital media.

---

*Part of the Chroma Flower creative ecosystem.*
