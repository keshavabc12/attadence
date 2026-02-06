import os
import re

SOURCE_DIR = 'd:/face/frontend/app'
DEST_DIR = 'd:/face/frontend_vite/src/pages'
IMAGE_COMP_PATH = '@/components/ui/Image' # Assuming we set alias or rel path

def migrate_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Transformations
    
    # 1. Remove "use client"
    content = content.replace('"use client";', '').replace("'use client';", '')
    
    # 2. Imports
    # next/link -> react-router-dom
    content = re.sub(r'import\s+Link\s+from\s+["\']next/link["\']', 'import { Link } from "react-router-dom"', content)
    
    # next/navigation -> react-router-dom
    # Handle useRouter -> useNavigate
    if 'useRouter' in content:
        content = re.sub(r'import\s+.*useRouter.*\s+from\s+["\']next/navigation["\']', 'import { useNavigate } from "react-router-dom"', content)
        content = content.replace('const router = useRouter()', 'const navigate = useNavigate()')
        content = content.replace('router.push', 'navigate')
        content = content.replace('router.back()', 'navigate(-1)')
        content = content.replace('router.refresh()', 'window.location.reload()') # Crude approx
    
    # next/image -> Custom Image component
    # We need to figure out the relative path to components/ui/Image.
    # Since we are putting everything in src/pages, usually components is src/components.
    # We can use absolute import if configured, or relative.
    # Let's assume absolute '@/' works if I configure aliases, but for now let's try to calculate relative or just use a placeholder string to be replaced.
    
    content = re.sub(r'import\s+Image\s+from\s+["\']next/image["\']', 'import Image from "../../components/ui/Image"', content) 
    # Note: path dept depends on file location. We will fix import paths crudely or use absolute.
    # Better: 'import Image from "/src/components/ui/Image"' (Vite supports absolute from root if configured? No, usually /src is mapped or simple relative).
    # Let's use simplified relative replacement logic later or just put it there.
    # Actually, simpler: replace with `import Image from '@/components/ui/Image'` and ensure vite alias `@` -> `/src`.
    content = re.sub(r'import\s+Image\s+from\s+["\']next/image["\']', "import Image from '@/components/ui/Image'", content)

    return content

def main():
    if not os.path.exists(DEST_DIR):
        os.makedirs(DEST_DIR)

    for root, dirs, files in os.walk(SOURCE_DIR):
        for file in files:
            if file == 'page.tsx':
                full_path = os.path.join(root, file)
                rel_path = os.path.relpath(full_path, SOURCE_DIR)
                
                # Construct dest path
                # e.g. admin/dashboard/page.tsx -> src/pages/admin/dashboard.tsx (flatter?) or src/pages/admin/dashboard/index.tsx?
                # Use src/pages/admin/dashboard.tsx seems cleaner for simple files, but folders are good for co-location.
                # Let's stick to folder/index.tsx style to match Next.js mental model or folder/Page.tsx
                
                parts = rel_path.split(os.sep)
                parts[-1] = 'Page.tsx' # Rename page.tsx to Page.tsx
                
                dest_path = os.path.join(DEST_DIR, *parts)
                dest_folder = os.path.dirname(dest_path)
                
                if not os.path.exists(dest_folder):
                    os.makedirs(dest_folder)
                
                new_content = migrate_file(full_path)
                
                with open(dest_path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Migrated {rel_path} -> {dest_path}")

if __name__ == "__main__":
    main()
