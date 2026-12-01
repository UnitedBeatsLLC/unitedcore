# UnitedCore — Deploy / Run Locally

No build step for UnitedCore itself (static dashboard + docs + submodules).

```powershell
git clone --recurse-submodules https://github.com/UnitedBeatsLLC/unitedcore.git
git submodule update --init aicrm          # owner CRM console, :3007
npm --prefix aicrm install                 # once; copy aicrm/.env.example -> aicrm/.env
npm --prefix aicrm run dev                 # aicrm on http://localhost:3007
npm --prefix ..\AngelAgent\backend start     # AngelAgent on http://localhost:4173 (sibling checkout or submodule)
# HyperNexus kernel expected on http://localhost:7778 (hypernexus-go; start from the HyperNexus checkout)
```

Open `dashboard/index.html` from disk → **System & privacy → Connect** (AngelAgent), then **CRM Pipeline → Load pipeline** (aicrm, login-gated). Heavy processes: start them BelowNormal (`Start-Process -WindowStyle Hidden` + `(Get-Process node).PriorityClass='BelowNormal'`) on shared machines. Production hosting is Robert's open call (Hetzner first candidate in AngelAgent's spec); there is no production deployment of this dashboard yet — do not claim one.
