import zipfile
import os

def create_zip(source_dir, output_filename):
    # Exclude these directories/patterns
    excludes = {
        'node_modules', '__pycache__', '.venv', 'venv', '.git', '.idea', '.vscode', 'dist', 
        '.DS_Store', 'project_backup.zip', 'create_project_zip.py'
    }

    with zipfile.ZipFile(output_filename, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            # Modify dirs in-place to skip excluded directories
            dirs[:] = [d for d in dirs if d not in excludes]
            
            for file in files:
                if file in excludes or file.endswith('.zip') or file.endswith('.pyc'):
                    continue
                    
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, source_dir)
                
                print(f"Adding {arcname}...")
                try:
                    zipf.write(file_path, arcname)
                except Exception as e:
                    print(f"Failed to add {arcname}: {e}")

if __name__ == "__main__":
    print("Zipping project...")
    create_zip('.', 'project_backup.zip')
    print("Done! Created project_backup.zip")
