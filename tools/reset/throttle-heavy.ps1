# throttle-heavy.ps1 - drop BELOW-NORMAL priority on heavyweight batch processes
# so the workstation stays responsive (directive: "throttle heavyweight processes
# to below-normal priority"). Deliberately does NOT touch services or infra:
# the HyperNexus kernel, dev API servers, and terminals keep normal priority -
# throttling those would re-wedge memory writes (proven hazard 2026-12-08).
#
# Targets: media/ML/test batch jobs that eat CPU/GPU in bursts:
#   realesrgan-ncnn-vulkan (GPU upscaling), ffmpeg (encoding), Cypress (test
#   runner + its bundled ffmpeg). Auto-detected by name; safe to run any time.
#
#   powershell -File throttle-heavy.ps1           # dry-run (what would change)
#   powershell -File throttle-heavy.ps1 -Apply    # actually lower priority

param([switch]$Apply)

$heavyNames = @('realesrgan-ncnn-vulkan.exe', 'ffmpeg.exe', 'Cypress.exe')
Write-Host "=== Heavy-process throttle (below-normal) ==="
$changed = 0
foreach ($n in $heavyNames) {
	Get-Process -Name ($n -replace '\.exe$', '') -ErrorAction SilentlyContinue | ForEach-Object {
		$cur = $_.PriorityClass
		if ($cur -eq 'BelowNormal') {
			Write-Host ("  [ok] {0} (pid {1}) already BelowNormal" -f $n, $_.Id)
		} else {
			if ($Apply) {
				$_.PriorityClass = 'BelowNormal'
				Write-Host ("  [set] {0} (pid {1}): {2} -> BelowNormal" -f $n, $_.Id, $cur)
			} else {
				Write-Host ("  [dry] {0} (pid {1}): {2} -> would set BelowNormal" -f $n, $_.Id, $cur)
			}
			$changed++
		}
	}
}
if ($changed -eq 0) { Write-Host "  (no heavy batch processes running)" }
Write-Host "=== done ==="
