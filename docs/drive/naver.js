// https://guide.ncloud-docs.com/docs/ko/application-maps-url-scheme-vpc
const origin = {name:'정자3동 행정복지센터', id:'11812029', route:'3zigXI,2AAGBn'};
const encode = encodeURIComponent;

// Use the same point for web and app. The Naver web route stores longitude
// then latitude as base-62 integers in ten-millionths of a degree, offset by 200°.
function point(route) {
  const digits = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const [lng,lat] = route.split(',').map(token => {
    let value = 0;
    for (const c of token) value = value * 62 + digits.indexOf(c);
    return (value - 2000000000) / 10000000;
  });
  return {lat,lng};
}

export function mapPlatform({userAgent, maxTouchPoints}) {
  if (/Android/i.test(userAgent)) return 'android';
  if (/iPhone|iPad|iPod/i.test(userAgent) ||
      (/Macintosh/i.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return 'web';
}

export function mapLinks(place, platform, pageURL) {
  // Places without a stored Naver ID open as a search, where directions are one tap away.
  if (place.query) {
    const query = encode(place.query);
    return {search: link('search?query=' + query, 'https://map.naver.com/p/search/' + query)};
  }
  const poi = p => [p.route, encode(p.name), p.id, 'PLACE_POI'].join(',');
  const mapWeb = 'https://map.naver.com/p/entry/place/' + place.id;
  const carWeb = 'https://map.naver.com/p/directions/' + poi(origin) + '/' + poi(place) + '/-/car';
  const start = point(origin.route), dest = point(place.route);

  function link(action, web) {
    const path = action + '&appname=' + encode(pageURL);
    if (platform === 'android') {
      const href = 'intent://' + path + '#Intent;scheme=nmap;action=android.intent.action.VIEW;' +
        'category=android.intent.category.BROWSABLE;package=com.nhn.android.nmap;' +
        'S.browser_fallback_url=' + encode(web) + ';end';
      return {href, web};
    }
    return {href:platform === 'ios' ? 'nmap://' + path : web, web};
  }

  return {
    map: link(`place?id=${place.id}&mode=detail&lat=${dest.lat}&lng=${dest.lng}&name=${encode(place.name)}`, mapWeb),
    car: link(`route/car?slat=${start.lat}&slng=${start.lng}&sname=${encode(origin.name)}` +
      `&dlat=${dest.lat}&dlng=${dest.lng}&dname=${encode(place.name)}`, carWeb)
  };
}

// Keep the actual anchor tap as the launch gesture. A successful handoff
// must cancel the iOS timer so returning to the guide never redirects again.
let pending;
export function cancelMapFallback() {
  clearTimeout(pending);
  document.removeEventListener('visibilitychange', cancelMapFallback);
  window.removeEventListener('pagehide', cancelMapFallback);
}

export function bindMapLinks(sheet, place, pageURL) {
  cancelMapFallback();
  const platform = mapPlatform(navigator);
  const links = mapLinks(place, platform, pageURL);
  for (const anchor of sheet.querySelectorAll('[data-naver]')) {
    const {href, web} = links[anchor.dataset.naver];
    anchor.href = href;
    if (platform !== 'web' && anchor.dataset.naver === 'map') {
      anchor.append(' 앱');
      anchor.setAttribute('aria-label', '네이버 지도 앱에서 ' + place.name + ' 열기');
    }
    if (platform === 'web') {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    } else if (platform === 'ios') {
      anchor.onclick = () => {
        cancelMapFallback();
        const tapped = Date.now();
        document.addEventListener('visibilitychange', cancelMapFallback);
        window.addEventListener('pagehide', cancelMapFallback);
        pending = setTimeout(() => {
          cancelMapFallback();
          if (!document.hidden && sheet.open && Date.now() - tapped < 2600) {
            location.assign(web);
          }
        }, 1800);
      };
    }
  }
}
