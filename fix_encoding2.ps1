$content = Get-Content 'D:\web-development\courses\react\diplom\taskmind\index.html' -Raw -Encoding UTF8
$content = $content -replace 'Loading your workspace…', 'Loading your workspace...'
$content = $content -replace 'Loading your workspacea\?', 'Loading your workspace...'
$content = $content -replace 'Still loading — this can take a moment on a slow connection\.', 'Still loading... this can take a moment on a slow connection.'
$content = $content -replace 'Still loading a\?\?', 'Still loading...'
Set-Content 'D:\web-development\courses\react\diplom\taskmind\index.html' -Value $content -Encoding UTF8
Write-Host 'Done'
