<div align="center">

# dsh-issues

**DSH के लिए एकीकृत इश्यू-ट्रैकर ब्रिज (Jira, Linear, ZenTao, Plane): स्टेटस मानकीकरण, MR/PR लिंकिंग और 3-स्तरीय रीड-ओनली सुरक्षा**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` के लिए निर्मित · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-issue-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## मुख्य विशेषताएँ

- **एकीकृत स्टेटस मानकीकरण**: Jira, Linear, ZenTao और Plane के इश्यू को एक समान स्टेटस मॉडल में लाता है।
- **3-स्तरीय रीड-ओनली डिफ़ॉल्ट सुरक्षा**: डिफ़ॉल्ट `readOnly: true` पर केवल `issue_search` और `issue_get` उपलब्ध होते हैं; राइट मोड में सभी बदलावों के लिए Fail-Closed `ctx.approval` अनिवार्य है।
- **द्वि-दिशात्मक MR/PR लिंकिंग**: `issue_link_pr` द्वारा `dsh-forge-git` / `dsh-github-bot` के साथ MR/PR जोड़ता है।
- **ज़ीरो-प्लेनटेक्स्ट प्रमाणीकरण व सीमित सारांश**: `dsh-keyseam` (`perrylinkSecret`) द्वारा SSRF-संरक्षित होस्ट-साइड प्रमाणीकरण और `maxSummaryBytes` (`8192` बाइट्स) सीमा।

## त्वरित शुरुआत

अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-issues
```

डिफ़ॉल्ट रीड-ओनली मोड में `issue_search` और `issue_get` का तुरंत उपयोग करें।

## अंतर्निहित टूल्स

| टूल | डिफ़ॉल्ट स्थिति (`readOnly: true`) | उद्देश्य |
| --- | --- | --- |
| `issue_search` | उपलब्ध (रीड-ओनली) | Jira, Linear, ZenTao व Plane में मानकीकृत स्टेटस के साथ इश्यू खोजता है। |
| `issue_get` | उपलब्ध (रीड-ओनली) | एकल इश्यू का विवरण, स्थिति और संदर्भ प्राप्त करता है। |
| `issue_create` | छिपा हुआ (राइट मोड + स्वीकृति) | Fail-Closed `ctx.approval` के बाद नया इश्यू बनाता है। |
| `issue_update_status` | छिपा हुआ (राइट मोड + स्वीकृति) | मानक स्टेटस के अनुसार इश्यू अपडेट करता है (`ctx.approval` आवश्यक)। |
| `issue_add_comment` | छिपा हुआ (राइट मोड + स्वीकृति) | इश्यू में टिप्पणी जोड़ता है (`ctx.approval` आवश्यक)। |
| `issue_link_pr` | छिपा हुआ (राइट मोड + स्वीकृति) | `dsh-forge-git` / `dsh-github-bot` के साथ MR/PR जोड़ता है। |

## कॉन्फ़िगरेशन

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-issues` प्लगइन को सक्षम या अक्षम करता है। |
| `readOnly` | `boolean` | `true` | 3-स्तरीय रीड-ओनली सुरक्षा (`true` होने पर केवल `issue_search` और `issue_get` उपलब्ध)। |
| `maxSummaryBytes` | `number` | `8192` | मॉडल को लौटाए जाने वाले सारांश की अधिकतम बाइट सीमा (G8)। |

विस्तृत जानकारी के लिए [docs/configuration.md](docs/configuration.md) देखें।

## इकोसिस्टम और सुरक्षा सीमा

- **क्रेडेंशियल अलगाव व SSRF सुरक्षा**: टोकन `dsh-keyseam` (`perrylinkSecret`) से होस्ट-साइड हल होते हैं और नेटवर्क आउटबाउंड SSRF-संरक्षित है।
- **Fail-Closed राइट्स**: स्वीकृति न मिलने पर सभी इश्यू परिवर्तन तुरंत रुक जाते हैं।

## विकास और लाइसेंस

```bash
pnpm run check
```

टाइपचेक, बिल्ड, यूनिट टेस्ट, `G1–G8` गेट और 11-भाषा README सिंक जाँच चलाता है। [docs/MARKET-en.md](docs/MARKET-en.md) व [LICENSE](LICENSE) देखें।
