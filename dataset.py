import kagglehub

# Download latest version
path = kagglehub.dataset_download("arihantjain09/indian-railways-latest")

print("Path to dataset files:", path)