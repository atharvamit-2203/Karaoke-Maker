import os
import shutil
import tempfile

def clean_temp():
    """Clean up temporary files"""
    temp_dir = tempfile.gettempdir()
    print(f"Cleaning up temporary files in {temp_dir}...")
    for filename in os.listdir(temp_dir):
        file_path = os.path.join(temp_dir, filename)
        try:
            if os.path.isfile(file_path):
                os.unlink(file_path)
            elif os.path.isdir(file_path):
                shutil.rmtree(file_path)
        except Exception as e:
            print(f"Error deleting {file_path}: {e}")

def clean_pycache():
    """Clean up __pycache__ directories"""
    print("Cleaning up __pycache__ directories...")
    for root, dirs, files in os.walk('.'):
        for dir_name in dirs:
            if dir_name == '__pycache__':
                dir_path = os.path.join(root, dir_name)
                try:
                    shutil.rmtree(dir_path)
                    print(f"Removed {dir_path}")
                except Exception as e:
                    print(f"Error removing {dir_path}: {e}")

if __name__ == "__main__":
    print("Starting cleanup...")
    clean_temp()
    clean_pycache()
    print("Cleanup completed!")
