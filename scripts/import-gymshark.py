"""Import a public Gymshark homepage HTML snapshot; never reads store credentials.
Usage: python3 scripts/import-gymshark.py /path/to/homepage.html
Descriptions are original concise Persian summaries, not full article translations.
"""
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse

BASE = 'https://uk.gymshark.com/'
TITLES = {
 'Apex x Analis Leggings': 'لگ اپکس × آنالیس',
 'Apex x Analis Zip Up Hoodie': 'هودی زیپ‌دار اپکس × آنالیس',
 'Apex x Analis Shorts': 'شلوارک اپکس × آنالیس',
 'Whitney High-Rise Regular Leggings': 'لگ فاق‌بلند ویتنی',
 'Element Baselayer T-Shirt': 'تیشرت لایه پایه المنت',
 'Arrival T-Shirt': 'تیشرت آرایوال',
 'Crest Straight Leg Joggers': 'شلوار جاگر راسته کرست',
 'Arrival 7" Shorts': 'شلوارک هفت‌اینچی آرایوال',
 '700ml Metal Insulated Straw Bottle': 'قمقمه فلزی عایق نی‌دار ۷۰۰ میلی‌لیتری',
 'Silicone Lifting Straps': 'بند لیفت سیلیکونی',
 'Element Baselayer Long Sleeve T-Shirt': 'تیشرت آستین‌بلند لایه پایه المنت',
 'Relaxed Beanie': 'کلاه بافت ریلکس',
 'Training Oversized Boxy Sweatshirt': 'سویشرت باکسی اورسایز ترینینگ',
 'Training Jacket': 'ژاکت ترینینگ',
 'Everyday Seamless Shelf Tank': 'تاپ بدون درز اوری‌دی',
 'Training Oversized T-Shirt': 'تیشرت اورسایز ترینینگ',
 'Everyday Seamless Zip Tracktop': 'گرمکن زیپ‌دار بدون درز اوری‌دی',
 'Everyday Holdall Small': 'ساک ورزشی کوچک اوری‌دی',
 'Everyday Seamless Tight Fit Crew Neck Tee': 'تیشرت جذب یقه‌گرد بدون درز اوری‌دی',
 'Everyday Seamless Racerback Sports Bra': 'نیم‌تنه ورزشی پشت‌قهرمانی بدون درز اوری‌دی',
}
COLORS = {'Black':'مشکی','Black Wash':'مشکی شسته‌شده','Black/Onyx Grey':'مشکی / خاکستری اونیکس','Espresso Brown':'قهوه‌ای اسپرسو','Grey':'خاکستری','Light Grey Core Marl':'خاکستری روشن ملانژ','Rich Maroon/Reset Pink':'زرشکی / صورتی','Tactical Teal':'سبزآبی','Tactical Teal/Interval Blue':'سبزآبی / آبی','White':'سفید','Zone Blue/Tranquil Blue':'آبی زون / آبی روشن'}
ARTICLES = {
 'Leggings Guide': ('راهنمای انتخاب لگ','مقایسه مدل‌های لگ برای پیدا کردن فرم و استایل دلخواه.'),
 'Sports Bra Guide': ('راهنمای نیم‌تنه ورزشی','آشنایی با مدل‌های مختلف نیم‌تنه و دسته‌بندی میزان حمایت آن‌ها.'),
 "Men's Shorts Guide": ('راهنمای شلوارک مردانه','مروری بر مدل‌های شلوارک برای باشگاه، دویدن و روزهای استراحت.'),
 'The Gymshark Running Hub': ('دنیای دویدن جیم‌شارک','مجموعه‌ای از مطالب و انتخاب‌های مرتبط با دویدن.'),
 'Pumper Pants every time': ('شلوارهای پامپر برای تمرین','نگاهی به استایل و کاربرد شلوارهای پامپر در باشگاه.'),
 'Treadmill Workouts 101: Run Smarter Indoors With Treadmill Plans, Motivation & Form Tips': ('آشنایی با تمرین روی تردمیل','مروری بر موضوعات برنامه‌ریزی و فرم دویدن در فضای بسته.'),
 'The Best Women’s Tracksuits to Live In This Season': ('ست‌های گرمکن زنانه این فصل','پیشنهادهای پوشاک ست برای روزهای خنک و استایل راحت.'),
 'Somatic Exercises | Workouts for Releasing Tension & Easing Stress': ('آشنایی با تمرین‌های سوماتیک','معرفی مطلبی درباره حرکات آرام و آگاهی از بدن.'),
 'The Ultimate Heavyweight T-Shirt Guide - Your Premium Wardrobe Staple': ('راهنمای تیشرت‌های ضخیم','بررسی تیشرت‌های سنگین و نقش آن‌ها در استایل روزمره.'),
 'Calisthenics For Beginners: 8 Exercises To Get Started': ('کلیستنیکس برای شروع','معرفی یک راهنمای مقدماتی درباره تمرین با وزن بدن.'),
 'Pull-Ups: How to Do Them and Get Your First Rep': ('راهنمای اولین بارفیکس','مروری بر مطلب آموزشی درباره حرکت بارفیکس و شکل‌های مختلف آن.'),
 'Progressive Overload: The Route To Results In Strength Training': ('آشنایی با اضافه‌بار تدریجی','معرفی مفهوم افزایش تدریجی چالش در تمرین قدرتی.'),
 'Strength Training For Runners': ('تمرین قدرتی برای دوندگان','معرفی مطلبی درباره ارتباط تمرین قدرتی و دویدن.'),
 'Best of Gymshark Anytime, Anywhere': ('اپلیکیشن جیم‌شارک','دسترسی به فروشگاه و مجموعه‌های جدید از طریق اپلیکیشن.'),
}
LINKS = {
 "Women's Leggings":'لگ زنانه',"Women's Gymwear":'پوشاک ورزشی زنانه',"Men's Gymwear":'پوشاک ورزشی مردانه','Accessories':'اکسسوری',
 'Gym Leggings':'لگ باشگاهی','Leggings With Pockets':'لگ جیب‌دار','High Waisted Leggings':'لگ فاق‌بلند','Scrunch Bum Leggings':'لگ پشت‌چین‌دار','Black Leggings':'لگ مشکی','Flared Leggings':'لگ دمپاگشاد','Seamless Leggings':'لگ بدون درز','Petite Gym Leggings':'لگ برای قد کوتاه',
 "Women's Gym Wear":'پوشاک ورزشی زنانه','Womens Gym Shorts':'شلوارک ورزشی زنانه','Running Shorts':'شلوارک دویدن','Sports Bras':'نیم‌تنه ورزشی','High Impact Sports Bras':'نیم‌تنه با حمایت زیاد','Black Sports Bras':'نیم‌تنه مشکی','Matching Sets':'ست ورزشی','Loungewear':'لباس راحتی',
 'Mens Gym Shorts':'شلوارک ورزشی مردانه','Shorts with Pockets':'شلوارک جیب‌دار',"Men's Running Shorts":'شلوارک دویدن مردانه','Gym T-Shirts & Tops':'تیشرت و تاپ ورزشی','Sleeveless T-Shirts':'تیشرت بدون آستین','Gym Stringers':'رکابی ورزشی',"Men's Baselayers":'لایه پایه مردانه',
 "Women's Underwear":'لباس زیر زنانه',"Men's Underwear":'لباس زیر مردانه','Gym Bags':'کیف ورزشی','Duffel Bags':'ساک ورزشی','Gym Socks':'جوراب ورزشی','Crew Socks':'جوراب ساق‌دار','Caps':'کلاه نقاب‌دار','Beanies':'کلاه بافت',
}
TRAINING = {'LIFTING':('تمرین قدرتی','پوشاک مناسب استایل تمرین با وزنه.'),'HIIT':('تمرین تناوبی','انتخاب‌های مجموعه تمرینات پرفشار.'),'RUNNING':('دویدن','پوشاک مجموعه دویدن برای مسیرهای مختلف.'),'PILATES':('پیلاتس','انتخاب‌های مجموعه تمرین استودیویی.'),'REST DAY':('روز استراحت','استایل راحت برای فاصله بین تمرین‌ها.')}


def web(value):
 if not value: return ''
 url=urljoin(BASE,value)
 if urlparse(url).scheme not in ('http','https'): raise ValueError('Unsupported source URL')
 return url

def asset(value):
 if not value:return ''
 return web(value.get('fields',{}).get('file',{}).get('url',''))

def image(fields):
 return asset(fields.get('desktopImage') or fields.get('mobileImage'))

def banner(fields):
 images=[a for a in fields.get('desktopAssets',[]) if a.get('fields',{}).get('file',{}).get('contentType','').startswith('image/')]
 return asset(images[0]) if images else ''

html=Path(sys.argv[1]).read_text()
match=re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>',html,re.S)
if not match:raise ValueError('No complete homepage payload found')
page=json.loads(match[1])['props']['pageProps']['pageContent']['fields']
body=page['pageBody']
products={};shelves=[];gifts=[];training=[];articles=[];categories=[];hero={}
for block in body:
 kind=block['sys']['contentType']['sys']['id'];f=block['fields']
 if kind=='stage':
  b=f['banners'][0]['fields'];hero={'title':'تازه رسیده: اپکس × آنالیس','description':'مجموعه جدید پوشاک تمرین قدرتی با همکاری آنالیس.','image':banner(b),'href':web(b.get('primaryCtaLink')),'collectionHref':web(b.get('secondaryCtaLink'))}
 elif kind=='webProductBlockCarousel':
  ids=[]
  for p in f.get('products',[]):
   title=TITLES[p['title']];color=COLORS[p['colour']]
   gender='زنانه' if p.get('gender')==['f'] else 'مردانه' if p.get('gender')==['m'] else 'اکسسوری'
   if 'Accessories' in p['type']:gender='اکسسوری'
   products[p['handle']]={'id':p['id'],'handle':p['handle'],'name':title,'originalName':p['title'],'description':f'{title}، رنگ {color}. از محصولات نمایش‌داده‌شده در صفحه اصلی جیم‌شارک.','color':color,'category':gender,'price':p['price'],'originalPrice':p.get('compareAtPrice'),'soldOut':not p['inStock'],'currencyLabel':'پوند','href':'/products/gymshark/'+p['handle'],'sourceUrl':BASE+'products/'+p['handle'],'images':[{'src':web(m['src'])+'&width=900','alt':f'{title}، {color}'} for m in p.get('media',[])], 'variants':[{'id':v['id'],'label':'سایز '+v['size'].upper(),'price':v['price'],'available':v['inStock'],'sku':v['sku']} for v in p.get('availableSizes',[])], 'sku':p['sku'],'fit':{'regular':'معمولی','slim':'جذب','oversized':'آزاد','tight':'جذب'}.get(p.get('fit'),'')}
   ids.append(p['handle'])
  title={'Apex x Analis':'اپکس × آنالیس','GIFTS FOR HIM':'هدیه برای آقایان','Gifts for Her':'هدیه برای بانوان'}[f['title']]
  shelves.append({'id':f['slug'],'title':title,'description':{'new-releases':'تازه‌های مجموعه اپکس و انتخاب‌های جدید.','gifts-for-him':'پوشاک و اکسسوری از پیشنهادهای هدیه مردانه.','gifts-for-her':'پوشاک و اکسسوری از پیشنهادهای هدیه زنانه.'}[f['slug']],'handles':ids,'href':web('/collections/'+f['slug'])})
 elif kind=='imageGridBlock':
  for index,item in enumerate(f['items']):
   z=item['fields'];gifts.append({'title':'هدیه برای بانوان' if index==0 else 'هدیه برای آقایان','description':'انتخابی برای دوستداران ورزش و استایل روزمره.','image':banner(z),'href':'#gifts-for-her' if index==0 else '#gifts-for-him'})
 elif kind=='contentBlockCarousel':
  is_training=f['title']=='How do you train?'
  groups=training if is_training else articles
  for group in f['contentSection']:
   g=group['fields'];cards=[]
   for entry in g['content']:
    c=entry['fields'];title,description=TRAINING[c['title']] if is_training else ARTICLES[c['title']]
    cards.append({'title':title,'description':description,'image':image(c),'href':web(c.get('buttonLink') or c.get('mediaLink'))})
   groups.append({'id':g['title'].lower(),'title':{'Women':'زنانه','MEN':'مردانه','Guides':'راهنماها','Trending':'پرطرفدارها','Training':'تمرین','Apps':'اپلیکیشن'}[g['title']],'cards':cards})
 elif kind=='webSeoBlock':
  for entry in f['categories']:
   c=entry['fields'];categories.append({'title':LINKS[c['title'].strip()],'links':[{'title':LINKS[l['fields']['title'].strip()],'href':web(l['fields']['url'])} for l in c['collections']]})

project_root=Path(__file__).resolve().parents[1]
path=project_root/'data/gymshark-home.fa.json'
previous_products=json.loads(path.read_text())['products'] if path.is_file() else []
cached_images={
 (product['handle'], photo['sourceUrl']): photo['src']
 for product in previous_products for photo in product['images']
 if 'sourceUrl' in photo and photo['src'].startswith('/images/gymshark/products/')
 and (project_root/'public'/unquote(urlparse(photo['src']).path).lstrip('/')).is_file()
}
for product in products.values():
 for photo in product['images']:
  cached=cached_images.get((product['handle'],photo['src']))
  if cached:
   photo['sourceUrl']=photo['src']
   photo['src']=cached

out={'source':'https://uk.gymshark.com/','capturedOn':'2026-12-05','currency':'GBP','hero':hero,'products':list(products.values()),'shelves':shelves,'gifts':gifts,'training':training,'articles':articles,'categories':categories,'about':{'title':'پوشاک باشگاهی و ورزشی جیم‌شارک','description':'مجموعه‌های زنانه، مردانه و اکسسوری برای تمرین و استفاده روزمره؛ در کنار راهنماهای انتخاب پوشاک و مطالب آموزشی مرتبط با ورزش.'}}
assert len(products)>0 and len(shelves)==3 and len(training)==2
path.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'products':len(products),'shelves':len(shelves),'giftCampaigns':len(gifts),'trainingCards':sum(len(g['cards']) for g in training),'editorialCards':sum(len(g['cards']) for g in articles),'categoryLinks':sum(len(g['links']) for g in categories)},ensure_ascii=False))
