$ErrorActionPreference = 'Stop'
$sourcePath = 'D:\API\A2000ERP.Services\Services\SalesOrderService.cs'
$source = [System.IO.File]::ReadAllText($sourcePath)
$methodStart = $source.IndexOf('        private async Task EnsureSalesOrderHeaderMenuModeAsync(')
$methodEnd = $source.IndexOf('        private static string? ValidateSaveRequest', $methodStart)
if ($methodStart -lt 0 -or $methodEnd -lt 0) { throw 'Cannot locate actual menu guard method.' }
$method = $source.Substring($methodStart, $methodEnd - $methodStart)
$template = [System.IO.File]::ReadAllText((Join-Path $PSScriptRoot 'co-api-menu-harness.cs.txt'))
$testRoot = Join-Path $env:TEMP ('co-api-menu-test-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRoot | Out-Null
[System.IO.File]::WriteAllText((Join-Path $testRoot 'Program.cs'), $template.Replace('// ACTUAL_METHOD', $method))
[System.IO.File]::WriteAllText((Join-Path $testRoot 'MenuTest.csproj'), '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><TargetFramework>net8.0</TargetFramework><OutputType>Exe</OutputType><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable></PropertyGroup></Project>')
dotnet run --project (Join-Path $testRoot 'MenuTest.csproj') --verbosity quiet
if ($LASTEXITCODE -ne 0) { throw 'Menu resolution tests failed.' }
