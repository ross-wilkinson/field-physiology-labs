# Field physiology labs (first draft)

Six study-abroad labs (heat, terrain, breath-hold, g-forces, altitude, archery) that run at three budgets, an opt-out
template used in every lab, and a short HIPAA / FERPA / IRB orientation for instructors.
Summer 2027 is the first full run.

`web/` is a static page: `python -m http.server -d web 8000`.

Each lab needs a kind of place, not a named venue (any hot room, any long day on foot, any safe
water with a lifeguard, any karting track, any place well above sea level, any archery range), so
the labs work on any trip. `TRIPS` in `web/labs.js` lists each year's region and the labs that fit
its route; 2027 (Spain and Morocco) uses heat, terrain, breath-hold and g-forces. The altitude lab
has a calculator: students enter their trip's elevation and get the standard-atmosphere air
pressure and inspired oxygen pressure. Heat limits, breath-hold safety, the oximeter skin-tone bias and the archery claims cite their
sources on the page. In the breath-hold lab, breath-holds happen on land with the face in a bowl,
never underwater.
Venues, exact dates and hotels stay off the page on purpose.
