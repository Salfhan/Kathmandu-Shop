import { useEffect, useMemo, useState } from 'react';
import { api, auth } from '../../src/supabaseApi';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Gem,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Swords,
  UserRound,
  X,
  Zap,
} from 'lucide-react';

type Product = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  active: boolean;
  featured?: boolean;
};
type ShopSettings = {
  serverName: string;
  serverAddress: string;
  upiId: string;
  payeeName: string;
  announcement: string;
  currency: string;
};
type Order = {
  id: string;
  edition?: 'Java' | 'Bedrock';
  minecraftName: string;
  productName: string;
  quantity: number;
  total: number;
  currency?: string;
  status: string;
  utr?: string;
  createdAt: string;
};
type StaffRole = { role: string; scopes: string[] } | null;

const shopLogoSrc = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAL8AAADABAMAAACnsK8hAAABMmlDQ1BJQ0MgUHJvZmlsZQAAeJx9kD9Lw0AYxn+Wgn+og+jokLGLUhW6qEsVi05SI1id0jRJhbaGJKUIbn4BP4Tg7ChCZwcFQXAUP4I4uMYnCZIu9T3eu98993B37wuFGRTFCvT6UdCo14yT5qkx/cmURhqWHfpMDrl+3jPv28o/vkkx23ZCW+uXsh3ocV1pipe8jDsJtzK+SngY+ZH4JuHAbOyIb8Vlb4xbY2z7QeJ/Fm/1ugM7/zclp398pHVPucwu54T4dLG4xOCQDc117XoMiMRDOSI6opCGTmoik0COvhQXR0zSv+yJ6w/YHsVx/JhrByO4r8LcQ66VN2GhBE8vuZb31LcCK5WKyoLrwvcdzDdh8VX3nP01ckJtRlpbnQsNT7U5Uvb1X5tV0ToV1qj+AiCUTfu+YhZyAAAAMFBMVEXKz5OprYCChmdXXkM2PCkmKB4bIxgYHhcXGxUUGhMTGRISFxIRFhEPFREOFQsMEAuPwYVyAAAn70lEQVR42qW8e5zcdXX//zyfHWA3kMz7PRvumMzMBr6IQHY3EVu+1CbcvEsAQa0VguXyLVXBe22rorZW/FXBVqmiQNBalauX2qq5ELXiLcluQApCdj6zICQgO+d8lksmkJ3z++Pzmdld1Fa/33kkuzOzM5/P533e5/I657zORyb4HR4KWlNzAyIsmoRIUsUNJeYfkBpu+VMgEgF4osT/xSMhij/3zfibP1v6HRdANNyKw0icc7yY/1DAolvxroTexfw/PuJvfh74tRMk1d9+kIiqWu/SFVwtqCExRiJEYpj7jUrvoLMiqnZ+z2u33jOX37YDc/egkf+qN37zJngWgM6DofuOuNQIoEra1RkkKhqhqwKd5u+pRdIqz3vtphoboBJ+izr92gkav1mPNNclCRYLTXeVYOUUBZQkzO6uzj3h720HE1buXqOrp1q80Cr/D3bQk6k73hiZNQ6KhZGMaCEciRpxcy1k9TvaQVcCJiPeLGSUC+5/epT+ZyOOKId9aXkwVIK7axk05n/MDTvEoESwUGyyxqjzDa3+P13IdAUUt0V3aADtLkIL5TTQ+ZYZ55+g8d8tQmHnefkuLNpklVxa2kkVpNjtQoNc553k99jkToobtLaYBI0KEavpPAWQOUuKGn/7HvRM2WXess1lagyiS675lS2jGa4QBZXg0j26IhJ/0yYnS5rzpaUoxK46IhMpJJ55BKViXXcgKLSIUu5plow2fsMJOslzY8C8195KgTKOOeB+ZPYcIyl+RK3McWhzV0B99vJVIRJMKXTSUbDanAO2CnfQ6hq2BTBVknqHOnSa/42hpXl0naMV4k0s/ncRR8HdiTI6JzT04sE8Q2hZ4awK9VaUzia0Z0u5zvg8WVrQoKjJyprW6S6g2V1Bc87xp1LN5WmzRyhvghiDlq0XctXU5jjysruZwWB1nsOeteRGIf/ORKpgIVcizf/7RoBGw4xCdkYMrtrFAez/vQxFrW/1fKstASSdImA2oLVNQZFUsF5U7GzNMRGu+Z665Nszd1dco/660yl1XUWSq1BnmyuEwcrqiTGiolGRRRvVciASDHDRrq26a8yjy8PHg0IyrNCozz+BBSAP+b7RHEK21T5z0PJQXOTMrYpUzjnrsfdpChKjgmJl6RojlaosygKgJ3TNr1lgiFKj4tL1d7V0RwpJlbBFY2tEPAVkZqNJfN1Jl/594f6jxBoW3GbjsFLLX/QN98y2twLvqR5pKwWb2eKALPwcsgI4YGNWOfqvXvFOnbXB2KrUAM+RRh4863O0vZ4fv97ITyBdRevkemfuBq2WBJpLZWZTVnnPNSem3ZhuEGmkWg9gdAOjm0IwWWmeC6Pe9ZolrIvJPAXQWDZAotc9RcMdWf2P3znW05TYDED0CR2qdg2sUCFMjww+C0463U0ugLKr4hCRCBI9Bovq22zwxf+QzppT15BDS71mgWCe65OJI7XenkRIJT9BsQBPc82OOuurHeXIY/5mjr0WAFYB32ojYBBzLOca+6rzPLEigaSIRKSauuZSBYJH8KxlsuDjc47vpeasI/OJ1HOHpQATaOIK2mgo0Grkjqzr7FreSiMaVECJijioseRWm4scF7lLL9L4VlkqPd2JBa5zQGNrW447SkmO5BUkInMws4O3CBvnHt+nV1WizuY2vjWznk8UWNQ0VQiqNEBVwUq5MwnbWllsTU0HHCePWajIRHMedjl9qDVEOicIblttIXdCEmBRowaEVJlQ0ahI7ckkgnvaUFXFBYlIjIW3lpmx+Z7rj7adqbW5b0yNdxM/72oiqQUaqeKAhBKgKikhg9IcbG5lq89smB+WK+ODt2PzsXB1NqbFFRI6Ywrm+QbHCCVwQhMk6Jxw//g4dbQzHbBeFNPKidWHRpvJ6LY58dLHRlS7ptSAvrO6YF+iRAglSKMqGkKexiiAqJY3jUANMM0VWgdftuehL1/8o5dls2dIakZjFkGWhcUO3hIs5GHVSlogoWRkzuZlJnSa1cJ3om7mg697rHLF+GDnP16Wnbypm2oXmXmR4Urg6GbZ1AhAUo5gpQZASOOKEPKPu0HHgjOVOxOVoOCDpz429K5kM1e/89uvmxzdNguApVK22DFkJYMf/M89k+aan7gTwUkKI1gZOO3kXvLos88K7DJ0UedFf/yBsGfHvX0fu7kqo3OMY+u2rVvHXfucmY//ZHvvy4FKwEjAURsKECsjhNzNdIQiVbQcni87bWLUDjn8ka088vrHGl8ZSeaeIdbrtUp9BDAJeGE6IQuCkoBhQyMA2coaDrimhLkZu5zzxdaLLrl/ePkVIx5m7n3irz93eXLq8KwHrA+tOPXUsgTctZv1ROvBltCs54eralIzcOs0pSsjAejcOTQ8Hs9/941Dy1sPDXeufHjvI2+bg6QauKoW16Q9x5ErZIJrZbTAli2vVAGaIWRd6BZjgP96+b7H/nhdc+auD/jURpl59OPLqp1Zg8ufyrysLQgCBEoweAIR3NyMRhyLhkpxORY0ItDZoqdufeGvNtV14dTCydVhw44Nc53U2GqZU/4AiAkxV7NkNgyJR4Ho7oU7kKr3vOvEbYNvbTZ0xSlL01ZLwrzj08FVG9pq2Nxyize1kVrfaf97oB+AnW1t7+SZlkl5vAbsblNx6W8PMNDfhqcP/ibJYRd/MxnYzxY8fN9zKgy0223atGm323v6iQTp7+9v6579k6Hep8pmkZbRuiMHh6NYBcFAYoTHUzm18lXTWGfbc7OTZi5/bTVUdRZ6KxVK1V5xRoHyBJ20SHeT4btCsDwHAZkZHFw4YbdcOB7r+tyktBNkNlkIgIRuhacbMr1lCjZjaOE8K8HLCEnIdWTFaGxMyUEXf+XK27I4NDVnD/pm8CxExONcoeUuMCS9Nxwop6D51YgCJhICQLLylLMaKv6pkb676m5xcE7YqQHNHIOoaoHCA7To+qKujIQGhkk5qxS1G6casggsG/XriCcMX/Fgu7LsnKBSH+lda70KCpYDIAngaqYNA/GeiGbSqEyYhpYQpuOUBaCWKmXxMD36mq0TixdeGWfO33/8kpnlv9yVZoOjrVxMfdVfNemA+5bpkR7Qa+QYS59OCjy7Cc32mlsrpS4114gbWXS3GKZf9oOtFmfWXN7Z8ILWVd+RjyUy4loZyvdqWIt4MLVtRxa71QQtDNn6LgNoTzUHOPBLk4dwL1Ib6Pd7Bwb6pd2ZPmRXPzJ4/WXJMfXdz+583pcecnb+6LBL1x9z9E7bU00B3lgZbhjPHCJT7bY9kvRLblbt/gX97TZ7+y4DdOZHDIysv89372yT9LcHvHmoW/uQ3bsCyOBffgY/942vSp5OHzr+kazfd973mZMO6LT1maNT4LE/vKNl7Cnfa9LerdM1BvKt6R/oh+IED99pbbm52fZdbaEu0q8LRne2JQ7sTKQ+tGrz6IKl3zrw0at27b/w3tb2+vCu5q6jH/36iteNTT8/8XY2fM99QH/b+tsSWTHgtqfdjxwaiQMDfSUlkhrJ4TflKpGWTVxqJpTNq5Nxv/L4SP/poxf/9HGY6HPzzlgWtowt/cpM8+aLmiO3QNPyTQhExbcyWPY5pd8SaAfYcT8glXo5WMCwMtEbtSSEX6zey50zy6tb66jMTOPbas0jF3bSjatuKl20dcP8fD9Cg+yszCGrIcEgIXa2GZ1GE1CdaBLMjCAB3BA6/7xx57pt790+OjGspBI99c6UXOWf3XDXi6+7dYy5xSLccJu4ZcO2tFuMNJnggXGc6YVNV8sRiGch0hmLDamphFYWVyQzSKdlcbo6M9nKytMnd6ZrS8db2xQonbljrDhcxbtZSqVWqUaL6H4lWs2oSRiikj0wHd3c0xC7+ZgFc/HOpk8+tMXKzTpHvenTg9UxtUb5wagzG5+b92hN6gFk+XbHJXeffW+509oSvL07ffpeaJMsvXePHCL4rj3ebsd2m4HYun932t+Og8Ov3KFNif1tOyQNu+9s55e9rLUba+/pB8wHjPbu5u49/Xv62wPAk6VN2pXikk0jxrLw08gUIRhlxTVqxIIu1SijybPXJWc0lUpMx9z2Wg7SVs6E6jh4PYKUu2VCouZ1tUQhBsRb3CGQHbc+BbKgFrI6qAU1F6xeGarvnZCRW6ZrmNRrMS32VvZqEVYN3GxerTgSSt2XrhZN5TZiSkyaZeJ0pdpEHYcgo6ce8X6S4a3SSSNKJTYmiRCyUyQsbVabs4WwLkYvCoN9p8YBIPF7O5OHWOWl22N/P0IW2u0BBvbs1x4A5JgXH7z19r6q7rr4paf+yPbEdnugLv07B7SdnJyM/OJob8L+/QMA+RciJIcMRAaeTXrgyQj12uSoSJRApwkBqUUJIMuO2jvR3Of4tO+9p37kxPUjrhFtxnpNwe9YMtayFOhKqou8lubYojjBjKFiq3n6rEs+ui4ZySuAQHCo/MHVvxpPRp4dG7rsVqp89w1nBZXomq0YBW+k2ploAjav+ljsihUhszOGW7DszLA4uJy4SmIgOG5Sy4b+/NirKksb4ye8I8gDnWAbF+674RtljdHTymiQYP5buwG9kpqn4ASGFl+QhNpnrrw6YhAMlXjwN769vTKVsnh82XtedPmV287dLW+feOg7NVVBKycTAaM623MpSonBDFBLYiE2FUj7mNny2u2vjLFeBXMJcMR5Q4umkhf+1aeeGecnm8ZG/f7137db/+nmT1ddok7mwX+wkifWpubgFOEMoO+kdr9qG9U9oX3Pzze2/7310DPvmtjVph3ae3zPMYdWWrb87AXXnDr04+/f/ig796zadO9drb8e+6evHvsjiwPBIp4dtig7NDuUNsCefgaQ/oH837NJkWQEEyDdO+YZfmyqORSTimh61KWXx5cf99lPjtuBX6LVuL82xWOvTd71ncO+c6aqVNXAqNSrPYCIzSnX9pX3qu5A2arHNcGswg7b8hwqALzjyRZa87cy/3/GKR+/aSvLnZ3xxrGP77HfLPbbzvmfeGG468dQf2Z6attuDTw+0B/LKVgxpjFT680XwbN8pKnhbsX7kFVmnLbv79+yu9LchufBlTzz6+je3r/3A535x/S50d33j02nrvrjwoZ9N1spb/z1+64Lrrp/auasysPSJGQGyfiQy0N7DHjf2eGSAZ/tWiot5220gGdnDgg9+O/eDOwcg2bHwL9gtp33o8f7KUb/cbfs/1b/Ndx1KNrXr0X/b+cjWRx85KXnVGzfs3KOD+zzaT+bt9qEEspbqzkdaM4dE2u0nEzxzNwxKg5VY+eFnr/0wKNHUJ6/8kH/3wSM+MSEv/7sDtGFlMxB0ytPW1S//8gWdOxZN/eT9N39zaW67HhDwZhmIURbm5ZZSXkMQBB887pfDTtZCylmUcpPThkbkJ/2To+miDU3XUgeT3Bt3ZFvzkrKEj41MV9/TMAm/AkdCAkalYiES1S3k4FfJe9HUFi+lOn7o1yon3IgfWnc6O25Zte3Jiztqd681I5U1MdbyKuPAn23wVl9Mt71yY6rJojzZrVQR89wCtDDnBAcJOMxMNYebEhqHffWfvj+KGybeess/JmV8rK9FhScvWiVQOquKMDUycUf6y3OrS87oeYYaGF7JK12mphlAkmMYBzrXPvD23Rcc/43jPnKrtA7+I6KbMXX+5mYqTjnGarKiD4kz45+UanzmH4zWoxs2NwxitRncklkAI64tdSOCJWa9Opre8qPhezud9u033Zo+0WJlyD8RDPY+FGtx+bffGII2LIlC2NoC3zaVwuBL12R05dJ1SDEiw0RCAhIJGDjqi8N4urmiaXgmC8rgOVXvmMJMZ3wY9lxPxYNPnDQcaVlsgncyqNw/XhZwIyk3LD9SUquvGLVupl+IyMDP+I/vNX65yPo+tejAsxJPUsxnqA0Oj9o4SRZrgoFK6gFqtaJ2GAPEsnFRVWjlOl+RUHi7pPAaElzqgcfXwN6U0r6rO9cfJ9JykvKyk2ncvFVqi1FZFCOEEDTV/d5WiYMM1pCkaiEEY0NDYwBXZJF1K+JJzyvZYV8ZhseOR2GmUX1cN8kiz1bWT+741B1WiWHGQl4utiZBWz88gwVXVw4c9T5v+pE+GUOTQJZXzGbz/lIwMMNVnv1sBpKAlJ9cD+qHH9OQa2752VddnHJsLW3UZWhv0CCTeZYUnvqyzHRkr83gDK1uPLnXE1ciVJFuNzPpFfcr62zfEfAsvKCKlBXpUKt9XrdqRqxHtVX1yqKlQSKaFq659Sk7KBxcLSORJJXqkdfUiXn21ANLJWJuc4cd+vVYunTV4sHIunMWJcFJjsX7vBnFiYQIlZH7b11L1CjDGS4KHbNDZsBcQSrHn9CsdpoqBAvzYrID8YDTL7r4XdsPe8NHvXNaHD25KaMRmji4Z8SR8ESS3hzsBkUIWeWkqiIxCSzZsV0Roh/5zmHd+CbBvag2x16ebILpY1857SWnD+x7m8ahtY8u+YQny1YXwFmzOoN9S3TjlH8tCA2PJNXHJWJUCdvdIFht5juf/+COLW8UKnmpQl3BhaQAhxWRE9cv3/SKay/wxrm70uwCaWVBIXWr1JYtPvV5ujdlOonlGFBtNI9YVpaABIK41MOTgZkvlreilpR7zCADKOXWffiGXW/54cqfvfmSJW5971rUfOZL9RezUSuXr1N3/an/fctmYYmrS/MvH8/giZM2T1afOvLYdAaJC0a2xcmJI8Jk3r61fC0l3FDL7j4e5IMvfJXCaOdra8rfHfm8gr6ly53oNubMBYmueiEq4fHtZG+9+jvN0abJpQeMDR3QdJCv/J+84lIkgQZS0Rog9737AugbPjzBYgqVyglrkP3/9oMz31y18DY96GVX8+5spq9Mtvuyc+5432UK6p2r1eyxSuWg5ZOnbK+OpzMBQZHgrmUBebfBEy/e9uGjjb6L+6+Co0ZPexPK5PA1t7uh9G1czn4733QDS1bczvHXbh69xOS+bz10Y5Dwgg/s/8m1jb/J+w2VcOCnZzZ8vn2oDK1HqlkgRuJ+JQBfsWJnMDjwC8GStfucvMLQ6b2fG8/XWFb2wUGW3849y7//hyly45PfmwDufv6ffPQzyd1fOfezf/r/TXZUTyM8tuGpRZ8PydRkOe+khgTQzsND+xtULmwaQ9uXHrSt0dBesiIG0QzCOHQu2ec84MGqAUxdSKux45L0Tz989E+vzxbf9LFq+vAfnvPSjX/ymdVdulGOrv3LfrjBgldDMsJkB8Cv6NriVXMa8779jDHwAuy6CIHtrwzaspn1X112zt3DS/e7qDx1zbnby3OZIQHd0QH2mQxU1nBK0WCxnN8R5lUwf35gE5jO62zOdoyfH7ea+GiGtyZ+ekD9Wx+b/os3BdVtRhJD3nIXOa3PIc5g1H4QRs7LzaS+chgOPm21AWZFOtx5deGNh4al7v8YAsy8LqBTEaD8rx8pT333wkPXHX7T252lXW/qh5wNEVKnrxqOoikBgl36uSBhv/qhwMHVrpGFvHhwqB37wWSivFmA8LMRipZrtveiSwOtqztfWHbNGon0MpzK4huAYHFU9O1YSEYEe/k6C4QQDJ4+N4cGARPAbQYbd4I9BWS7IuIEJDg//AQE+6S3frwmr56WCMbOD8TvAxJlzUMlns7o2xygAgojj0jkgQck5D1a1WhBcbvr56uXYTFgdM6EIBKmf34sj78sYlZDXKJGyNGM77Cci+T3Vs+mY/SJ26P7XQ5w+low8vILVvAnDHTx16cmH12C4HEsoKWAH7IaJoaBGHBaakCCYVn18iSgbuHubBWOLwb2Us0iewtIoAYSPABlBBf5yv7bedyxKHSC+3+5hCu+YHHP2+DRweD+pJvmyE7ldZ96xiBKsIc/AucHyhLz9kJepA1ugoBRibEgMIXPvx73HJ14FvlawO+WQCvC3uGAvwvcsAS0f1VzadGe76yjmSKBglQheSdqaKgaHGI8AA6Q6BC476Ybo/dJoGZ5fdylW0r3JIbQtNArLSflvQVT0q+jasiCtcSweQZYBArHvrnbhKxSBWEMtpVvoPzhgCY54SIKNhlCWQKUgkjOwSARQmeROYHFjoRf8HQS2LKJ6OPP9toxvW4OZ8oagM3Fm+OB+Gy129q3p4FvBNRHcKu6BUgM2ZM2HRgAt85YxwqaSbMDVJjp7kUAeLtcXjQMpEcUOROI1PIP+Leh/KE1yM43gWKJE0NSH0cljETwT7iHXnBEkvwEa7o9r1/WCGDqeeJqZ8Kjbw8CrTXCM8MBsgDjGdKpqOeWHJDmVQTlRqD80NqiXoh5JBRk0mo3cfdKN4fv3/I9bO8amOkPRPaMBHv8WcCIWCY4VWsYCYjcbk2BRaK597dYqQfE3SJlOgXnN5dzNUEiWAzP7tgMzxALGbkQnCqBSGCy7J6ckyM7CL8KBI+dByLOUzcuD8+7tPr6yB7AanjB/cjteJ99cbdFIAwdEnEhJjOn3JBzwJLzTZg6CqyOhC8sKmP7JQbSCRnCQqsidL6AhKV3AC0CQdxzloAIMQp9Iz0WnRQlIu+7rwpOkM6GcZdn16rsSYL79yzgVuoI+KGAOV+rlrPyTcE6i1dfW6jegy51gKEsLDhq0ttcweCgP7tPH7vz3M4CyZIPnZ+HC88CM6uEvaeAWUdwSpadbHIAQGeJIIFH/+SGZ/tOAFzqIRj3njL9vPs4u37rwLvHtt8FhINf9Z+HNzsD6ZdPVaQGD5Ll5SAkwCGfhM5LA8G8Og6lYA8uqnhuT/sEPJO3rQNGZfCP7j/F2ZmsWAHmL9l74Bv+gul/BZL3r6ud+eMfX857W5NJ37tTqnt2RPhB4W2++bfA1iiiy2+juqe0+vaJ1U8VaHJnOUtq8vl3fANuvMDvOqxRCZWHz8i1KHt8ZBLOfH+oH/3azfGdJ/3dUERqcsKb39qmetsrDt32x3U1YJ+F00szsMCeJSaV3aUng9111NWFSzhlcvDDP/vKtd9rVhNvdcarT8S3HtPM+QDToHDn8snOJR80t+M6DWCCDddt+Sv6zHYt8KOO35aq/kE6uHpdiMBMANuv1Fl92wOnf4Eo9UxXfOQNU3/hCQ79kPD3D4VXTEbPggXi14ga977j1Q/eLUjg60JZPIO/WktJxYfHZpqDy8rfW9c5/4ZyrzIYdpd4KNh4MjQ6dOwHlX0c6PwXwD8/UYXqk3dELLorfXkZa/2lT13laDQIWAj4l66Gs8cba88VzDkRSs3RsTzrAAlJpXxysH+LumXdog6sM+DrN61SBpc0JpqdluSUphjDGkDZdeCyvIx8ZtdlzKxt8pL3fJbRoA6X08jO3+/sesSfn1h0K6lZvLe/o1L2L55OqVJ/7TBMbE2lHjulcEXAF1cBKW82z4TOail380ZfFlopNG3vjatF/pKpz088A0v+8bC906dOaPqDT0vRLF19/dobzxA3oVH/Kkxs9FTKOiG+ctKAw9fjj/81qyCAPORCLHLIZ174188DWi3KY7Z1tPYewMKzX6PVUj6/++s1IZSI/mD1ngXVpsU+fNvecY14DghiYz8D+eVKkO9eGfJilHcrKgHhXQZu9385+06Mlc56q4wSwxljAAcvPzcSsFLEdbR5xpcvOOHPQuOBzUOdRksNosRYD/t+I79A+MP78q5872cAHrnYQLw6hipIHAxbWk+cs/wd16nJv3w6G0mAUlSXX4ZHdn/WtwyOPO+2LaZEiTWJVes0z+3lu79auw6QpU2gMlVAxbyL064O1djQslZr4mfx+SctvO3sF/3kugW7162QANWSA4tOvvXVZwye9e2PpIpU4rIlarimHBS+eVw3+ft3HPjeUpDL3weP5VAPQIemWn2nNFRT7UxM3Fl/GRP7fFRelQxPglCCSjM8FCbL374mRWqV+ikTmspQ6Iwhb+oktW6nzF2AvmAkF7yP8GRXlaI+/8Ezb5BmaMqy48caOjGx5dNHnss1zXObMebFECN73onve68yFOuvmWpuDMmyYdUUDnIv9a1Acw6hAwxUxzkGEPpyRl7U5Os7ngw2MTTaGRuXFy7ZlLa2bP1prbV4kYEESjlT6P7q5qH6pcdct0FireKW0pCQXeD8fO231pRW7bMEECRkz3xhubwZIl4KWciqRhxqwPBmGic3V5a3tRqVEw++Pp1qVO65SnqkgQgL/uW9//C1Z++oVKIFd0+DwcFO38jIy2g+85S4xL1A2Oeflz55zyu6fET50XVjOj08FgXYho3U41TzvvuOuuS76e4boknvBEr8lxNv2aRHvGVrIW+PKpdNlg9amQOMQN7BIHnlL54YFikEVv76ZNTnO8gVl1cteEtscOiYtZUNf/CxX3yjnF9GKSMScZ/+jvkTw4+PC0g0tbC7GVsHp2HuLAwwkrBmNxCIGUx7Ov3VFEI74ChByg9daUzXPztdVcB1v8TqEGMUqsjMO6QI50K2Vkh0zmxKDoP7/dA5g0J3v/s1r08NXK9oYt4yy15ikRWxMjw7e6FE3OLSiwLceXJOGA2EgwgkV88SMYYLavvVaxoFRwKwwXPPS1Uh7HaIOKXzoO/VvQqqzOFV3DUCUxfGQhrZ2pxo1G20LhMHzJuHvXrWJQVr9nhMn7TgQvX0Jnb2eK+bBqWsqholqiyq34Hfee0NELdGL6kAZgUIkiX79NVBqOJOHc+IGdBpEFE0qgaF5KDzhMrypql04VqpY3Vyvu5Tw+PRLj7RaUD2d00gVBIJEghq2Xv7a4JKQxwqgWn6Vrgdg8aoda0Da68OxJWTQVZudyXv8Et5d0JW0KxkyTmI37nWVb1zcBYDdL4gAVdtwiHHN3EVz+tjriV3NbuCoN3huYPKyLIzAqUXezEVFUMUK9EjUMovhzfL1MUngjz4LgqdsRiSkcXDY2dTvRborGiQDX0Vjbz+iFt3d8nVjTrY265Y9sIsyKmTs/NirpRi0OjmBrLkBWNSvvPa65vlgwoQNbm+mzld6c3PcPFhr3v/64Zf8FpfsK5zy1HDLyx4jgWbqz+uPCNQOmkSRXACApRkDifonpFxyy56QZi+RGU+A+rtt9N3zczNy99584LKO2+n77q735Nx+DeYOyXTuujgLLBick43U7oEppzsw8IL3xzlzo/dtkt9rBppxEoHSKqNZAzcZwxgfIxgf7YWZXrJZKfRjDk92Wq++PxA6bzx3PcQW2jON6XRKy/fs3ZdaL770BU2eCGwYrZry1HXX07BWA4Hnvdxa3Lgsd93Sqf3PMmt4aDJwIXbZ+1cUSiFOfMnLHzBOinf+YOrF//BsnKvOy8/FZi67IjxBdx9PMA+V3wc2O9rkdbRQ4UoQnbnz88LLF6YdbuMBb86mTeSVPnPYYtTlwwtjJ1Uez0ZdZja+m/Ll9LqcVJDeGrpbMey02rI5FGTyFl5+hnnzh9YwGoaDIjh+FeME+55Onntvf++Kkg+NEQLfrCqM+nCUDll+EbPAYxUhAe2FChjw2v+5seB0vLtFoLiaMx7sDtLKhCJjpRNSO4Z3kzL42mHXaU69cxlbiD3Pbjw7Vv+8UM4R/zbEmCGgEnfqsPHy0cuR0Jl4Kqw/CWLmlEuvMtbFC2KguReyglvlvcChc7ZY4qBLR0nOei0IDVj0g7YssJzeqR4U/YeB1Xk5plJdn4UJupP6OQPW1Owz3HNlO4oQlF9L+WRikrSUYnRWw+P3BGBmVPeF7J4EdTpNCmjLO54TsCoNU2WAnvvCjx5jnJKSlh4u0jkgu2dnJGPhFjMs5ZAwGKMUxajq3WOOgHgJ9/44+0OGhsaCU8NweF3LVxxyIMrls98cU35iU88NHRgEwu+FWjUJx+Z/vA0sijrcRSjhahgRdD3mJ+0YwUt3Vfe8Zr3ac43VbD1MHPH9Ppf/XD9z5o/+U5W3lS9uTNGj1X4vHc9f5JkqblpxCJU6kW5PshNDFbzAQKLzIxrZeE4RH9w1/fvy3tBokBac8NTKo8/WBWP1GlNVzWiQ9Fx23f1D24kWqBlICEmtWI8k33lJsn7q3jO1Yw6YRql8+I3/q/nAbx0xvNpZCtn5bTz8LMyqrEHG0vfHh4HthxxojgQ1Y2oQ/WyFOzZp2V9d3gPjahG1LdahCfuHccNFt/f9QUb0tAam3ki1kOcPquwpaeOMyQgP1xXlPaCaayc0iB2T1CiN4kSu6ObwSxwwIfPgwrePK0wpeSbqaZsfXpYg/7RuV0TzusA+90gOSFBJJismG/JoJV5dN08Xsd/Xe9pfe+ON2ztuqSLT1TtTGarNPb9Q/dNjnvzsmqnuXezBYjuMR9m7tGN2E/W55z1uaN667OQF7MU6Xu0WVAXO0/+4Lrmz1I5+vg48t5KKOaJV0AMhZuNbhGpFoOVbupG0aCYz3yJUpDAI7Zo6C+3aXSD/d/fx0zT5P7j5LDkHeN1qaxqws1UArXCO0hE6iEKc/iUpd4A6mxgi3l9OioEv+8XhfH0Vc/6858Bnez5lw3dwVZYXxbifDo0sdsF1JD7okTn8mrmPim6eULIodHMyQ+vqkCslF8zfcY8+l7PPRujtRBib0q5O3+AxPks6t5UrRPTXsx9eOlrX1AlHNR//lHjXXbd3G869FVyV4QKOS2QBFVNjR6RmdiHI2AaanXybrwEYOZNj7xxBI4/4cE/jUjAbXYN+YhNHM7lTqtJDLkhJOQAcO6jms9vhr5qdzA5h+53LvnbCkm87ejNXQFJdY5qMH1Kb3rMnjN0aEVlmUgkLjv1NSuCxEqw+dOXe9/0wAnDh3Ue/JPYpR/GObO8Hk9Goudz/J20C3yS+bvV3bwYKaawKnMGEe5cMn32cW856Hs5m9fnLgCSFWEOe0znrUBq4ddYYEFikBg62eoYY8wXvfeC6w87Zc11ZdOoGsO8CUYbzG9H4IYrs/dVyNtc4TdM5OcTVBWS4aLdFZCfDvzv0/e9mpy+IvM8zNDS7lyepvl0ai7FZN49CWYRjEkMEpAYk8EAkr/Tf+PFZ7xVLebWWJvzzSSf63K1IG75RBe10MVF4bmjwjZnjqAySrEhJtc8uW8v9a+E2a9JtTvSqlmryK8kDtYKbFr5tWF/6mblLEQl0spq2r2VxlStr3uzCqnlw3RuQIi4EltWkOiBWF+kSfXeBAmV2nN22H59Ud3HvtWeDRRNqXkjxG6d7hhFUS0pwZA9V0KRmFWjuwaInUbPTYUCr0F0q2oMaP637qig5POTAJUanuKh9Ot7rHPW2fWvbhLEsxh792So1zS65e07n537n+c6oPZ0gs+Z0LV80gIJUZAYVVDDJUhEkNDz9ARXVHKPG4eqxBiBVpqVu7fXEGJk0kqzUyxzgqb3yDXoXE87d9BfI40A/sSKefZJMdvc3Z6kS5aeq67RCW6g4i1tIHNdSSgmvmLMx5FiVYttjWWVemhCeTBGNM39868PoQf5DTdhCT2flvvEnlrIYM2L5EJTzQd+pToH/nbBbzFvqlFxCa5IzFXE8lHZnAIteBaidvc6j12VzBtdh+kp0Be21TtWVQyfl2X2pkYUpeKazyMyfw/m5y9R0BA0EpVaq8gJcl5IEWNKMRbFjaw7GVsB8tkMWmF2TF6iW75fBcqRsgtBsRyyuUn0lhOZ2YanxQQ2pRbFDFrOrE/RSkAlqOBoOnuHhdxJzZZnkQ6ZdzWqQTGxJcVkf2GdB4v/bveTaEAwxKMSKr/HPUyy3/UE/7eP7P8Hl80WOpmoPBgAAAAASUVORK5CYII';

const productCategories = ['Ranks', 'Kits', 'Coins', 'Crates', 'Keys', 'Custom Items'];

const emptySettings: ShopSettings = {
  serverName: 'Kathmandu SMP',
  serverAddress: 'play.kathmandusmp.net',
  upiId: '8415801703@fam',
  payeeName: 'Salfhan Jamatia',
  announcement: 'Adventure starts here. Gear up for your next journey.',
  currency: 'INR',
};

const statusLabels: Record<string, string> = {
  awaiting_payment: 'Awaiting payment',
  payment_submitted: 'Payment submitted',
  payment_verified: 'Payment verified',
  processing: 'Preparing delivery',
  delivered: 'Delivered',
  rejected: 'Payment rejected',
};

function money(value: number, currency = 'KC') {
  if (currency === 'KC') return `${new Intl.NumberFormat('en-IN').format(value)} KC`;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
}

async function copyOrderId(orderId: string) {
  try {
    await navigator.clipboard.writeText(orderId);
  } catch {
    const field = document.createElement('textarea');
    field.value = orderId;
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  }
}

function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<ShopSettings>(emptySettings);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [minecraftName, setMinecraftName] = useState('');
  const [minecraftEdition, setMinecraftEdition] = useState<'Java' | 'Bedrock'>('Java');
  const [quantity, setQuantity] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [utr, setUtr] = useState('');
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletTransactions, setWalletTransactions] = useState<any[]>([]);
  const [topupOpen, setTopupOpen] = useState(false);
  const [topupRupees, setTopupRupees] = useState('100');
  const [topupUtr, setTopupUtr] = useState('');
  const [adminTopups, setAdminTopups] = useState<any[]>([]);
  const [trackingId, setTrackingId] = useState('');
  const [trackingName, setTrackingName] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [user, setUser] = useState<{
    userId: string;
    email?: string;
    name?: string;
  } | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminTab, setAdminTab] = useState('orders');
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [draftProduct, setDraftProduct] = useState({
    name: '',
    category: 'Ranks',
    description: '',
    price: '99',
  });
  const [draftSettings, setDraftSettings] =
    useState<ShopSettings>(emptySettings);
  const [inviteEmail, setInviteEmail] = useState('');
  const [coOwnerEmail, setCoOwnerEmail] = useState('');
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [promoCodes, setPromoCodes] = useState<any[]>([]);
  const [promoUsages, setPromoUsages] = useState<any[]>([]);
  const [draftPromo, setDraftPromo] = useState({ code: '', discountType: 'percent', discountValue: '10', maxUses: '', expiresAt: '' });
  const [busy, setBusy] = useState(false);

  async function loadShop() {
    setLoading(true);
    try {
      const response = await api.get('/api/shop');
      setProducts((response.data.products || []) as Product[]);
      const next = {
        ...emptySettings,
        ...(response.data.settings || {}),
        upiId: response.data.settings?.upiId || emptySettings.upiId,
        payeeName: response.data.settings?.payeeName || emptySettings.payeeName,
      } as ShopSettings;
      setSettings(next);
      setDraftSettings(next);
    } catch {
      setNotice(
        'The shop is temporarily unavailable. Please refresh in a moment.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function restoreUser() {
    try {
      const current = await auth.getUser();
      setUser(
        current
          ? { userId: current.userId, email: current.email, name: current.name }
          : null
      );
      if (current) {
        void loadWallet();
        try {
          const response = await api.get('/api/admin/session');
          setStaffRole(response.data.role as StaffRole);
        } catch {
          setStaffRole(null);
        }
      } else {
        setStaffRole(null);
      }
    } catch {
      setNotice('Sign-in could not be restored. Please try again.');
    }
  }

  useEffect(() => {
    void loadShop();
    void restoreUser();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    }
  }, []);

  const categories = useMemo(() => ['All', ...productCategories], []);
  const [category, setCategory] = useState('All');
  const visibleProducts = products.filter(
    product =>
      product.active && (category === 'All' || product.category === category)
  );

  async function copyServerAddress() {
    try {
      await navigator.clipboard.writeText(settings.serverAddress);
      setNotice('Shared Java + Bedrock server address copied.');
    } catch {
      setNotice('Copy is unavailable in this browser. Select the server address to copy it.');
    }
  }

  async function signIn() {
    try {
      await auth.signInWithRedirect();
    } catch {
      setNotice(
        'Sign-in could not start. Check browser storage and try again.'
      );
    }
  }

  async function signOut() {
    try {
      await auth.signOut();
      setUser(null);
      setStaffRole(null);
      setWalletBalance(0);
      setWalletTransactions([]);
      setNotice('You have been signed out.');
    } catch {
      setNotice('Sign-out could not complete. Please try again.');
    }
  }

  async function loadWallet() {
    try { const response = await api.get('/api/wallet'); setWalletBalance(Number(response.data.balance || 0)); setWalletTransactions(response.data.transactions || []); } catch { setWalletBalance(0); }
  }
  async function submitTopup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try { const response = await api.post('/api/wallet/topups', { rupees: Number(topupRupees), utr: topupUtr.trim() }); setNotice(`Top-up submitted: ${response.data.coins} KC. Coins will be credited after UPI verification.`); setTopupOpen(false); setTopupUtr(''); await loadWallet(); }
    catch (error) { setNotice(errorMessage(error, 'Could not submit top-up.')); } finally { setBusy(false); }
  }
  async function loadAdminTopups() { try { const response = await api.get('/api/admin/wallet-topups'); setAdminTopups(response.data.items || []); } catch { setNotice('Could not load wallet top-ups.'); } }
  async function approveTopup(id: string) { try { await api.put(`/api/admin/wallet-topups/${id}/approve`, {}); await loadAdminTopups(); setNotice('Top-up approved and KC credited.'); } catch (error) { setNotice(errorMessage(error, 'Could not approve top-up.')); } }
  async function createOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { setNotice('Please sign in before purchasing with Kathamandian Coins.'); return; }
    if (!selected || !minecraftName.trim()) return;
    setBusy(true);
    try {
      const response = await api.post('/api/orders', {
        productId: selected.id,
        edition: minecraftEdition,
        minecraftName: minecraftName.trim(),
        quantity,
        promoCode: promoCode.trim(),
      });
      setActiveOrder(response.data.order as Order);
      setWalletBalance(Number(response.data.walletBalance ?? walletBalance));
      setPromoCode('');
      setUtr('');
      setSelected(null);
      setNotice('Order placed successfully. Kathamandian Coins were deducted from your wallet.');
      await loadWallet();
    } catch (error) {
      setNotice(
        errorMessage(error, 'Could not create your order. Please try again.')
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeOrder || !utr.trim()) return;
    setBusy(true);
    try {
      const response = await api.put(`/api/orders/${activeOrder.id}/payment`, {
        minecraftName: activeOrder.minecraftName,
        utr: utr.trim(),
      });
      setActiveOrder(response.data.order as Order);
      setNotice(
        'Payment reference submitted. The team will verify your UPI payment.'
      );
    } catch (error) {
      setNotice(errorMessage(error, 'Could not submit payment reference.'));
    } finally {
      setBusy(false);
    }
  }

  async function trackOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await api.get(
        `/api/orders/${encodeURIComponent(trackingId.trim())}`,
        {
          params: { minecraftName: trackingName.trim() },
        }
      );
      setTrackedOrder(response.data.order as Order);
      setNotice('');
    } catch (error) {
      setTrackedOrder(null);
      setNotice(
        errorMessage(
          error,
          'Order not found. Check the order ID and Minecraft username.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadAdminOrders() {
    try {
      const response = await api.get('/api/admin/orders');
      setAdminOrders((response.data.orders || []) as Order[]);
    } catch {
      setNotice('Could not load orders. Check your staff permissions.');
    }
  }

  async function updateOrder(order: Order, status: string) {
    try {
      await api.put(`/api/admin/orders/${order.id}`, { status });
      await loadAdminOrders();
      setNotice(`Order ${order.id} updated.`);
    } catch (error) {
      setNotice(errorMessage(error, 'Could not update order.'));
    }
  }

  async function loadAdminProducts() {
    try {
      const response = await api.get('/api/admin/products');
      setAdminProducts((response.data.items || []) as Product[]);
    } catch (error) {
      setNotice(errorMessage(error, 'Could not load the catalogue. Check owner permissions.'));
    }
  }

  function resetProductDraft() {
    setEditingProductId(null);
    setDraftProduct({ name: '', category: 'Ranks', description: '', price: '99' });
  }

  function editProduct(product: Product) {
    setEditingProductId(product.id);
    setDraftProduct({ name: product.name, category: product.category, description: product.description || '', price: String(product.price) });
    setAdminTab('products');
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = { ...draftProduct, price: Number(draftProduct.price), active: true };
    try {
      if (editingProductId) {
        await api.put(`/api/admin/products/${editingProductId}`, payload);
        setNotice('Product changes saved.');
      } else {
        await api.post('/api/admin/products', payload);
        setNotice('Product added to the shop.');
      }
      resetProductDraft();
      await Promise.all([loadShop(), loadAdminProducts()]);
    } catch (error) {
      setNotice(errorMessage(error, 'Could not save product.'));
    }
  }

  async function toggleProduct(product: Product) {
    try {
      await api.put(`/api/admin/products/${product.id}`, { active: !product.active });
      await Promise.all([loadShop(), loadAdminProducts()]);
      setNotice(product.active ? 'Product hidden from the public shop.' : 'Product published to the shop.');
    } catch (error) {
      setNotice(errorMessage(error, 'Could not update product.'));
    }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    try {
      await api.delete(`/api/admin/products/${product.id}`);
      await Promise.all([loadShop(), loadAdminProducts()]);
      if (editingProductId === product.id) resetProductDraft();
      setNotice('Product deleted.');
    } catch (error) {
      setNotice(errorMessage(error, 'Could not delete product.'));
    }
  }

  async function saveSettings(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await api.put('/api/admin/settings', draftSettings);
      await loadShop();
      setNotice('Shop settings saved.');
    } catch (error) {
      setNotice(errorMessage(error, 'Could not save settings.'));
    }
  }

  async function loadTeam() {
    try { const response = await api.get('/api/admin/team'); setTeamMembers(response.data.members || []); }
    catch (error) { setNotice(errorMessage(error, 'Could not load the team.')); }
  }

  async function loadPromoCodes() {
    try { const response = await api.get('/api/admin/promo-codes'); setPromoCodes(response.data.items || []); setPromoUsages(response.data.usages || []); }
    catch (error) { setNotice(errorMessage(error, 'Could not load promo codes and usage.')); }
  }

  async function savePromoCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (staffRole?.role !== 'owner') { setNotice('Only the Owner can create promo codes.'); return; }
    setBusy(true);
    try {
      await api.post('/api/admin/promo-codes', { ...draftPromo, code: draftPromo.code.trim().toUpperCase(), discountValue: Number(draftPromo.discountValue), maxUses: draftPromo.maxUses ? Number(draftPromo.maxUses) : null, expiresAt: draftPromo.expiresAt ? new Date(draftPromo.expiresAt).toISOString() : null });
      setDraftPromo({ code: '', discountType: 'percent', discountValue: '10', maxUses: '', expiresAt: '' });
      await loadPromoCodes(); setNotice('Promo code created and is ready for checkout.');
    } catch (error) { setNotice(errorMessage(error, 'Could not create promo code.')); }
    finally { setBusy(false); }
  }

  async function togglePromoCode(item: any) {
    try { await api.put('/api/admin/promo-codes/' + item.id, { active: !item.active }); await loadPromoCodes(); setNotice(item.active ? 'Promo code deactivated.' : 'Promo code activated.'); }
    catch (error) { setNotice(errorMessage(error, 'Could not update promo code.')); }
  }

  async function inviteCoOwner(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const response = await api.post('/api/admin/team/invite-co-owner', { email: coOwnerEmail.trim() });
      setCoOwnerEmail('');
      setNotice(response.data.emailed ? 'Co-Owner invitation sent by email.' : (response.data.message || `Share this invite link: ${response.data.joinUrl}`));
    } catch (error) { setNotice(errorMessage(error, 'Only the Owner can invite a Co-Owner.')); }
  }

  async function inviteModerator(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const response = await api.post('/api/admin/team/invite', {
        email: inviteEmail.trim(),
        role: 'staff',
      });
      setInviteEmail('');
      setNotice(
        response.data.emailed
          ? 'Moderator invitation sent by email.'
          : (response.data.message || `Share this invite link: ${response.data.joinUrl}`)
      );
    } catch (error) {
      setNotice(errorMessage(error, 'Could not invite moderator.'));
    }
  }

  useEffect(() => {
    if (adminOpen && staffRole) {
      void loadAdminOrders();
      void loadAdminTopups();
      if (staffRole.role === 'owner' || staffRole.role === 'co-owner' || staffRole.role === 'admin') void loadAdminProducts();
      if (staffRole.role === 'owner' || staffRole.role === 'co-owner' || staffRole.role === 'admin') void loadTeam();
      if (staffRole.role === 'owner' || staffRole.role === 'co-owner' || staffRole.role === 'admin') void loadPromoCodes();
    }
  }, [adminOpen, staffRole]);

  return (
    <div className="site-shell">
      <div className="topline">
        <span className="online-dot" /> KATHMANDU SMP{' '}
        <span className="topline-divider">/</span> OFFICIAL PLAYER STORE{' '}
        <span className="topline-right">SURVIVE · BUILD · CONQUER</span>
      </div>
      <header className="header">
        <a className="brand" href="#top" aria-label="Kathmandu SMP home">
          <span className="brand-mark">
            <img className="brand-logo" src={shopLogoSrc} alt="" />
          </span>
          <span>
            <strong>KATHMANDU</strong>
            <small>MINECRAFT SMP</small>
          </span>
        </a>
        <nav className="main-nav">
          <a href="#shop">Store</a>
          <a href="#how">How it works</a>
          <a href="#track">Track order</a>
        </nav>
        <div className="header-actions">
          {staffRole && (
            <button
              className="admin-trigger"
              onClick={() => setAdminOpen(true)}
            >
              <ShieldCheck size={16} /> {staffRole.role === 'owner' ? 'Owner Panel' : staffRole.role === 'co-owner' ? 'Co-Owner Panel' : staffRole.role === 'admin' ? 'Admin Panel' : 'Moderator Panel'}
            </button>
          )}
          {user ? (
            <>
              <span className="signed-user">
                <UserRound size={15} /> {user.name || user.email || 'Signed in'}
              </span>
              <button className="sign-in" onClick={signOut}>
                Sign out
              </button>
            </>
          ) : (
            <button className="sign-in" onClick={signIn}>
              Sign in / Create account <ArrowRight size={15} />
            </button>
          )}
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-grid" />
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> THE OFFICIAL KATHMANDU SMP STORE
            </div>
            <h1>
              YOUR NEXT
              <br />
              <em>ADVENTURE</em>
              <br />
              STARTS HERE.
            </h1>
            <p>{settings.announcement}</p>
            <div className="hero-actions">
              <a className="primary-btn" href="#shop">
                Explore the store <ArrowRight size={17} />
              </a>
              <span className="server-address">
                <span className="online-dot" /> {settings.serverAddress}
              </span>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="sun-glow" />
            <div className="block-stack block-one" />
            <div className="block-stack block-two" />
            <div className="block-stack block-three" />
            <div className="floating-gem">
              <Gem size={86} strokeWidth={1.2} />
            </div>
            <div className="hero-coordinate">
              27°42' N<br />
              85°19' E
            </div>
            <div className="hero-stamp">
              EST.
              <br />
              <b> SMP</b>
              <br />
              2024
            </div>
          </div>
          <div className="hero-foot">
            <span>01 — EQUIP YOURSELF</span>
            <span>MADE FOR THE GRIND</span>
            <span>SCROLL TO EXPLORE ↓</span>
          </div>
        </section>

        <section className="ticker">
          <span>✦</span> RANK UP YOUR JOURNEY <b>✦</b> EXCLUSIVE SMP ITEMS{' '}
          <b>✦</b> FAIR PLAY. EPIC LOOT. <b>✦</b> RANK UP YOUR JOURNEY <b>✦</b>
        </section>

        <section className="server-connect">
          <div className="section-wrap server-connect-inner">
            <div>
              <div className="eyebrow dark"><span /> ONE SERVER · TWO EDITIONS</div>
              <h2>JOIN THE <em>WORLD.</em></h2>
              <p>Java and Bedrock players connect to the same Kathmandu SMP address. Choose your edition in Minecraft, then use this shared address.</p>
            </div>
            <div className="server-connect-card">
              <span className="server-connect-label">SHARED SERVER ADDRESS</span>
              <strong>{settings.serverAddress || 'Server address coming soon'}</strong>
              <button className="primary-btn" onClick={() => void copyServerAddress()} disabled={!settings.serverAddress}>
                <Copy size={16} /> Copy address
              </button>
              <div className="edition-instructions">
                <div><b>JAVA EDITION</b><span>Multiplayer → Add Server → enter the address above.</span></div>
                <div><b>BEDROCK EDITION</b><span>Play → Servers → Add Server → enter the same address.</span></div>
              </div>
              <small>If the server team gives you a custom port, enter that port in Minecraft too.</small>
            </div>
          </div>
        </section>

        {user && <section className="shop-section section-wrap" id="wallet"><div className="section-heading"><div><div className="eyebrow dark"><span /> PLAYER WALLET</div><h2>KATHAMANDIAN <em>COINS.</em></h2></div><p>Exchange rate: ₹1 = 5 KC</p></div><div className="wallet-card"><div><span>AVAILABLE BALANCE</span><strong>{money(walletBalance)}</strong></div><button className="primary-btn" onClick={() => setTopupOpen(true)}>Exchange INR for KC <ArrowRight size={16} /></button></div><h3>Recent wallet activity</h3>{walletTransactions.slice(0,5).map((item,index)=><div className="total-line" key={item.id || index}><span>{item.description}</span><strong>{item.amount > 0 ? '+' : ''}{money(item.amount)}</strong></div>)}</section>}
        <section className="shop-section section-wrap" id="shop">
          <div className="section-heading">
            <div>
              <div className="eyebrow dark">
                <span /> THE MARKETPLACE
              </div>
              <h2>
                THE <em>LOOT</em> ROOM.
              </h2>
            </div>
            <p>
              Hand-picked upgrades for your
              <br />
              next chapter on the server.
            </p>
          </div>
          <div className="category-row">
            <div className="category-tabs">
              {categories.map(item => (
                <button
                  key={item}
                  className={category === item ? 'category active' : 'category'}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <span className="item-count">
              {visibleProducts.length.toString().padStart(2, '0')} ITEMS
            </span>
          </div>
          {loading ? (
            <div className="empty-state">Loading the marketplace…</div>
          ) : visibleProducts.length === 0 ? (
            <div className="empty-state">
              <Package size={34} />
              <h3>The chests are being stocked.</h3>
              <p>
                New gear and ranks will appear here soon. Check back with the
                server team.
              </p>
            </div>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product, index) => (
                <article className="product-card" key={product.id}>
                  <div className={`product-art art-${index % 4}`}>
                    <span className="product-number">
                      ITEM / {(index + 1).toString().padStart(2, '0')}
                    </span>
                    <div className="item-glyph">
                      {product.category.toLowerCase().includes('rank') ? (
                        <Swords size={52} />
                      ) : product.category.toLowerCase().includes('coin') ? (
                        <Gem size={52} />
                      ) : (
                        <Package size={52} />
                      )}
                    </div>
                    <span className="art-label">{product.category}</span>
                  </div>
                  <div className="product-info">
                    <div>
                      <h3>{product.name}</h3>
                      <p>{product.description}</p>
                    </div>
                    <div className="product-buy">
                      <strong>{money(product.price)}</strong>
                      <button
                        aria-label={`Buy ${product.name}`}
                        onClick={() => {
                          setSelected(product);
                          setQuantity(1);
                        }}
                      >
                        <ShoppingCart size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="how-section" id="how">
          <div className="section-wrap">
            <div className="eyebrow">
              <span /> SIMPLE. SECURE. MANUAL.
            </div>
            <h2>
              FROM CHECKOUT
              <br />
              TO <em>IN-GAME.</em>
            </h2>
            <div className="steps-grid">
              <div className="step">
                <span>01</span>
                <ShoppingBag size={25} />
                <h3>Choose your loot</h3>
                <p>Pick a rank, kit or upgrade from the store.</p>
              </div>
              <div className="step">
                <span>02</span>
                <Zap size={25} />
                <h3>Exchange for KC</h3>
                <p>Top up your Kathamandian Coins wallet with UPI and submit your UTR.</p>
              </div>
              <div className="step">
                <span>03</span>
                <ShieldCheck size={25} />
                <h3>We verify</h3>
                <p>A moderator verifies your UPI top-up before KC is credited.</p>
              </div>
              <div className="step">
                <span>04</span>
                <Gem size={25} />
                <h3>Loot delivered</h3>
                <p>
                  Our team delivers your purchase in-game and updates your
                  order.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="track-section section-wrap" id="track">
          <div>
            <div className="eyebrow dark">
              <span /> YOUR ORDER, YOUR STATUS
            </div>
            <h2>
              THE DELIVERY
              <br />
              <em>BOARD.</em>
            </h2>
            <p>
              Already placed an order? Enter your order ID and Minecraft
              username to see its progress.
            </p>
          </div>
          <div className="track-card">
            <form onSubmit={trackOrder}>
              <label>ORDER ID</label>
              <input
                value={trackingId}
                onChange={event => setTrackingId(event.target.value)}
                placeholder="Paste your order ID"
                required
              />
              <label>MINECRAFT USERNAME</label>
              <input
                value={trackingName}
                onChange={event => setTrackingName(event.target.value)}
                placeholder="Your in-game name"
                required
              />
              <button className="primary-btn" disabled={busy}>
                Check order <ArrowRight size={16} />
              </button>
            </form>
            {trackedOrder && (
              <div className="tracked-result">
                <div className="tracked-order-id">
                  <span>ORDER ID</span>
                  <code>{trackedOrder.id}</code>
                  <button type="button" className="copy-btn" onClick={() => void copyOrderId(trackedOrder.id)}>
                    <Copy size={14} /> Copy full Order ID
                  </button>
                </div>
                <span className="status-pill">
                  {statusLabels[trackedOrder.status] || trackedOrder.status}
                </span>
                <strong>{trackedOrder.productName}</strong>
                <span>{trackedOrder.edition || 'Java'} edition · {trackedOrder.minecraftName}</span>
                <span>
                  {money(trackedOrder.total, trackedOrder.currency || 'INR')} · Qty {trackedOrder.quantity}
                </span>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="brand footer-brand">
          <span className="brand-mark">
            <img className="brand-logo" src={shopLogoSrc} alt="" />
          </span>
          <span>
            <strong>KATHMANDU</strong>
            <small>MINECRAFT SMP</small>
          </span>
        </div>
        <p>Not just a server. Your world.</p>
        <span>© {new Date().getFullYear()} KATHMANDU SMP · PLAYER STORE</span>
      </footer>

      {notice && (
        <div className="notice" role="status">
          <span>{notice}</span>
          <button onClick={() => setNotice('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {topupOpen && user && <div className="modal-backdrop" onClick={() => setTopupOpen(false)}><div className="modal" onClick={event => event.stopPropagation()}><button className="modal-close" onClick={() => setTopupOpen(false)}><X size={19} /></button><div className="eyebrow dark"><span /> EXCHANGE SHOP</div><h2>GET <em>KATHAMANDIAN COINS.</em></h2><p className="modal-product">₹1 = 5 KC · UPI top-ups are credited after staff verification.</p><div className="upi-qr-panel"><strong>Pay ₹{Number(topupRupees) || 0}</strong><img src="/resources/upi-qr.png" alt="UPI payment QR code" /><p>Pay to {settings.payeeName} using the UPI ID below.</p></div><div className="upi-panel"><strong>{settings.upiId}</strong><small>{settings.payeeName}</small></div><form onSubmit={submitTopup}><label>AMOUNT IN INR</label><input type="number" min="1" max="10000" step="1" value={topupRupees} onChange={event => setTopupRupees(event.target.value)} required /><div className="total-line"><span>YOU RECEIVE</span><strong>{(Number(topupRupees) || 0) * 5} KC</strong></div><label>UPI TRANSACTION ID / UTR</label><input value={topupUtr} onChange={event => setTopupUtr(event.target.value)} minLength={6} maxLength={40} placeholder="Enter UTR after payment" required /><button className="primary-btn full" disabled={busy}>Submit top-up request <ArrowRight size={16} /></button></form></div></div>}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal" onClick={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>
              <X size={19} />
            </button>
            <div className="eyebrow dark">
              <span /> SECURE CHECKOUT
            </div>
            <h2>
              LOCK IN YOUR <em>LOOT.</em>
            </h2>
            <p className="modal-product">
              {selected.name} · {money(selected.price)}
            </p>
            <form onSubmit={createOrder}>
              <label>PLAYER EDITION</label>
              <select
                value={minecraftEdition}
                onChange={event => {
                  setMinecraftEdition(event.target.value as 'Java' | 'Bedrock');
                  setMinecraftName('');
                }}
                required
              >
                <option value="Java">Java Edition</option>
                <option value="Bedrock">Bedrock Edition</option>
              </select>
              <label>{minecraftEdition === 'Java' ? 'JAVA USERNAME' : 'BEDROCK GAMERTAG'}</label>
              <input
                value={minecraftName}
                onChange={event => setMinecraftName(event.target.value)}
                placeholder={minecraftEdition === 'Java' ? '3–16 letters, numbers or underscores' : '3–16 characters; spaces, letters and numbers'}
                minLength={3}
                maxLength={16}
                pattern={minecraftEdition === 'Java' ? '[A-Za-z0-9_]{3,16}' : '[A-Za-z0-9 _-]{3,16}'}
                required
              />
              <label>QUANTITY</label>
              <div className="quantity-control">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  −
                </button>
                <strong>{quantity}</strong>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                >
                  +
                </button>
              </div>
              <label htmlFor="promo-code">PROMO CODE (OPTIONAL)</label>
              <input
                id="promo-code"
                value={promoCode}
                onChange={event => setPromoCode(event.target.value)}
                placeholder="Enter promo code"
                autoCapitalize="characters"
              />
              <small className="fine-print">Leave blank to pay the regular price.</small>
              <div className="total-line">
                <span>SUBTOTAL</span>
                <strong>{money(selected.price * quantity)}</strong>
              </div>
              <div className="total-line">
                <span>ESTIMATED TOTAL BEFORE PROMO</span>
                <strong>{money(selected.price * quantity)}</strong>
              </div>
              <small className="fine-print">Any entered promo code is checked against the live promo rules when you place the order. The final discount and amount are calculated securely by the server.</small>
              <button className="primary-btn full" disabled={busy}>
                Create order <ArrowRight size={16} />
              </button>
            </form>
            <small className="fine-print">Sign in is required. Your KC wallet is charged automatically when you place an order. Add KC from the wallet panel using UPI.</small>
          </div>
        </div>
      )}

      {activeOrder && (
        <div className="modal-backdrop">
          <div className="modal payment-modal">
            <button
              className="modal-close"
              onClick={() => setActiveOrder(null)}
            >
              <X size={19} />
            </button>
            <div className="order-id-display">
              <span>YOUR COMPLETE ORDER ID</span>
              <code>{activeOrder.id}</code>
              <button type="button" className="copy-btn" onClick={() => void copyOrderId(activeOrder.id)}>
                <Copy size={14} /> Copy full Order ID
              </button>
            </div>
            <h2>
              ORDER <em>CONFIRMED.</em>
            </h2>
            <p className="modal-product">
              {activeOrder.productName} · {money(activeOrder.total, activeOrder.currency || 'KC')}
            </p>
            <p className="modal-product">{activeOrder.edition || 'Java'} Edition · {activeOrder.minecraftName}</p>
            <div className="upi-panel"><span>PAYMENT STATUS</span><strong>Paid with Kathamandian Coins</strong><small>{money(activeOrder.total, activeOrder.currency || 'KC')} deducted from your wallet. Status: {statusLabels[activeOrder.status] || activeOrder.status}.</small></div>
          </div>
        </div>
      )}

      {adminOpen && (
        <div className="admin-overlay">
          <aside className="admin-panel">
            <div className="admin-head">
              <div>
                <div className="eyebrow dark">
                  <span /> CONTROL ROOM
                </div>
                <h2>
                  SHOP <em>{staffRole?.role === 'owner' ? 'OWNER.' : staffRole?.role === 'co-owner' ? 'CO-OWNER.' : staffRole?.role === 'admin' ? 'ADMIN.' : 'MODERATOR.'}</em>
                </h2>
              </div>
              <button
                className="modal-close"
                onClick={() => setAdminOpen(false)}
              >
                <X />
              </button>
            </div>
            <div className="admin-tabs">
              {[
                'orders', 'wallet',                  ...(staffRole?.role === 'owner' || staffRole?.role === 'co-owner' || staffRole?.role === 'admin'
                  ? ['products', 'promo-codes', 'settings', 'team']
                  : []),
                ...(staffRole?.role === 'co-owner' ? ['co-owner'] : []),
              ].map(tab => (
                <button
                  className={adminTab === tab ? 'active' : ''}
                  key={tab}
                  onClick={() => setAdminTab(tab)}
                >
                  {tab === 'promo-codes' ? 'Promo Codes' : tab}
                </button>
              ))}
            </div>
            {adminTab === 'co-owner' && staffRole?.role === 'co-owner' && <div className="admin-content"><h3>Co-Owner Control Desk</h3><p className="muted">You can oversee orders, verify KC wallet top-ups, manage products, update shop settings and invite moderators. Only the Owner can appoint or replace Co-Owners.</p><div className="admin-order"><div><strong>{adminOrders.length} recent orders loaded</strong><span>Review delivery status in the Orders tab.</span></div><button className="text-action" onClick={() => setAdminTab('orders')}>Open orders</button></div><div className="admin-order"><div><strong>{adminTopups.length} pending KC top-ups</strong><span>Verify UTR references before crediting wallets.</span></div><button className="text-action" onClick={() => setAdminTab('wallet')}>Review top-ups</button></div><div className="admin-order"><div><strong>Shop and team controls</strong><span>Products, settings and moderator access are available in their tabs.</span></div><button className="text-action" onClick={() => setAdminTab('team')}>Manage team</button></div></div>}
            {adminTab === 'wallet' && <div className="admin-content"><h3>Pending KC top-ups</h3>{adminTopups.length === 0 ? <p className="muted">No pending top-ups.</p> : adminTopups.map(item => <div className="admin-order" key={item.id}><div><strong>{item.coins} KC · ₹{item.rupees}</strong><span>Customer: {item.userId}</span><span>UTR: {item.utr}</span></div><button className="primary-btn" onClick={() => void approveTopup(item.id)}>Verify & credit</button></div>)}</div>}
            {adminTab === 'orders' && (
              <div className="admin-content">
                <h3>Incoming orders</h3>
                {adminOrders.length === 0 ? (
                  <p className="muted">No orders yet.</p>
                ) : (
                  adminOrders.map(order => (
                    <div className="admin-order" key={order.id}>
                      <div>
                        <strong>{order.productName}</strong>
                        <span>{order.edition || 'Java'} Edition · {order.minecraftName}</span>
                        <span>{money(order.total, order.currency || 'INR')}</span>
                        <div className="admin-order-id">
                          <span>ORDER ID</span>
                          <code>{order.id}</code>
                          <button type="button" className="copy-btn" onClick={() => void copyOrderId(order.id)}>
                            <Copy size={13} /> Copy full ID
                          </button>
                          <small>UTR: {order.utr || 'Not submitted'}</small>
                        </div>
                      </div>
                      <select
                        value={order.status}
                        onChange={event =>
                          void updateOrder(order, event.target.value)
                        }
                      >
                        {Object.keys(statusLabels).map(status => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            )}
            {adminTab === 'products' && (
              <div className="admin-content">
                <h3>{editingProductId ? 'Edit product' : 'Add a product'}</h3>
                <form onSubmit={saveProduct}>
                  <label>PRODUCT NAME</label>
                  <input value={draftProduct.name} onChange={event => setDraftProduct({ ...draftProduct, name: event.target.value })} maxLength={80} required />
                  <label>CATEGORY</label>
                  <select value={draftProduct.category} onChange={event => setDraftProduct({ ...draftProduct, category: event.target.value })} required>
                    {productCategories.map(item => <option key={item} value={item}>{item}</option>)}
                  </select>
                  <label>DESCRIPTION</label>
                  <textarea value={draftProduct.description} onChange={event => setDraftProduct({ ...draftProduct, description: event.target.value })} maxLength={500} placeholder="Explain what the player receives and any important conditions" required />
                  <label>PRICE (KATHAMANDIAN COINS)</label>
                  <input type="number" min="1" max="500000" step="1" value={draftProduct.price} onChange={event => setDraftProduct({ ...draftProduct, price: event.target.value })} required />
                  <small className="field-help">Enter the price in whole KC. Exchange rate: ₹1 = 5 KC.</small>
                  <button className="primary-btn full">{editingProductId ? 'Save changes' : 'Add product'} <ArrowRight size={16} /></button>
                  {editingProductId && <button type="button" className="text-action full" onClick={resetProductDraft}>Cancel editing</button>}
                </form>
                <h3 className="subhead">Manage catalogue ({adminProducts.length})</h3>
                {adminProducts.length === 0 ? <p className="muted">No products yet. Add your first listing above.</p> : adminProducts.map(product => (
                  <div className="admin-order product-admin-row" key={product.id}>
                    <div>
                      <strong>{product.name}</strong>
                      <span>{product.category} · {money(product.price)} · {product.active ? 'Published' : 'Hidden'}</span>
                      <small>{product.description}</small>
                    </div>
                    <div className="product-admin-actions">
                      <button className="text-action" onClick={() => editProduct(product)}>Edit</button>
                      <button className="text-action" onClick={() => void toggleProduct(product)}>{product.active ? 'Hide' : 'Publish'}</button>
                      <button className="text-action danger-action" onClick={() => void deleteProduct(product)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {adminTab === 'promo-codes' && (staffRole?.role === 'owner' || staffRole?.role === 'co-owner' || staffRole?.role === 'admin') && (
              <div className="admin-content promo-admin-content">
                <h3>Promo code management</h3>
                <p className="muted">Review every code and its recorded checkout usage. Only the Owner can create or activate/deactivate codes.</p>
                {staffRole?.role === 'owner' && <form className="promo-create-form" onSubmit={savePromoCode}>
                  <h3 className="subhead">Create a promo code</h3>
                  <label>PROMO CODE</label>
                  <input value={draftPromo.code} onChange={event => setDraftPromo({ ...draftPromo, code: event.target.value.toUpperCase().replace(/\s/g, '') })} minLength={3} maxLength={32} pattern="[A-Z0-9_-]{3,32}" placeholder="EXAMPLE10" required />
                  <label>DISCOUNT TYPE</label>
                  <select value={draftPromo.discountType} onChange={event => setDraftPromo({ ...draftPromo, discountType: event.target.value })}><option value="percent">Percentage (%)</option><option value="fixed">Fixed amount (KC)</option></select>
                  <label>DISCOUNT VALUE {draftPromo.discountType === 'percent' ? '(1–100%)' : '(KC)'}</label>
                  <input type="number" min="1" max={draftPromo.discountType === 'percent' ? 100 : 500000} step="1" value={draftPromo.discountValue} onChange={event => setDraftPromo({ ...draftPromo, discountValue: event.target.value })} required />
                  <label>MAXIMUM USES (OPTIONAL)</label>
                  <input type="number" min="1" step="1" value={draftPromo.maxUses} onChange={event => setDraftPromo({ ...draftPromo, maxUses: event.target.value })} placeholder="Unlimited" />
                  <label>EXPIRY (OPTIONAL)</label>
                  <input type="datetime-local" value={draftPromo.expiresAt} onChange={event => setDraftPromo({ ...draftPromo, expiresAt: event.target.value })} />
                  <button className="primary-btn full" disabled={busy}>Create promo code <ArrowRight size={16} /></button>
                </form>}
                <h3 className="subhead">Active and past codes ({promoCodes.length})</h3>
                {promoCodes.length === 0 ? <p className="muted">No promo codes created yet.</p> : promoCodes.map(item => <div className="admin-order promo-code-row" key={item.id}>
                  <div><strong>{item.code}</strong><span>{item.discountType === 'percent' ? item.discountValue + '% off' : money(item.discountValue) + ' off'} · Used {item.usesCount || 0}{item.maxUses ? ' / ' + item.maxUses : ' times'}</span><small>{item.expiresAt ? 'Expires ' + new Date(item.expiresAt).toLocaleString() : 'No expiry'} · {item.active ? 'Active' : 'Inactive'}</small></div>
                  {staffRole?.role === 'owner' && <button className="text-action" onClick={() => void togglePromoCode(item)}>{item.active ? 'Deactivate' : 'Activate'}</button>}
                </div>)}
                <h3 className="subhead">Recent promo usage ({promoUsages.length})</h3>
                {promoUsages.length === 0 ? <p className="muted">No promo codes have been used yet.</p> : promoUsages.map(item => <div className="admin-order promo-usage-row" key={item.id}><div><strong>{item.code} · −{money(item.discountAmount)}</strong><span>{item.minecraftName} · {item.productName}</span><small>Order {item.orderId} · {new Date(item.createdAt).toLocaleString()}</small></div></div>)}
              </div>
            )}
            {adminTab === 'settings' && (
              <div className="admin-content">
                <h3>Store settings</h3>
                <form onSubmit={saveSettings}>
                  <label>SERVER NAME</label>
                  <input
                    value={draftSettings.serverName}
                    onChange={event =>
                      setDraftSettings({
                        ...draftSettings,
                        serverName: event.target.value,
                      })
                    }
                  />
                  <label>SERVER ADDRESS</label>
                  <input
                    value={draftSettings.serverAddress}
                    onChange={event =>
                      setDraftSettings({
                        ...draftSettings,
                        serverAddress: event.target.value,
                      })
                    }
                    placeholder="Your shared Java + Bedrock server address"
                  />
                  <small className="field-help">One address is displayed to both Java and Bedrock players. Update it here when your server address changes.</small>
                  <label>UPI ID / VPA</label>
                  <input
                    value={draftSettings.upiId}
                    onChange={event =>
                      setDraftSettings({
                        ...draftSettings,
                        upiId: event.target.value,
                      })
                    }
                    placeholder="yourname@bank"
                  />
                  <label>UPI PAYEE NAME</label>
                  <input
                    value={draftSettings.payeeName}
                    onChange={event =>
                      setDraftSettings({
                        ...draftSettings,
                        payeeName: event.target.value,
                      })
                    }
                  />
                  <label>STORE ANNOUNCEMENT</label>
                  <textarea
                    value={draftSettings.announcement}
                    onChange={event =>
                      setDraftSettings({
                        ...draftSettings,
                        announcement: event.target.value,
                      })
                    }
                  />
                  <button className="primary-btn full">
                    Save settings <Check size={16} />
                  </button>
                </form>
              </div>
            )}
            {adminTab === 'team' && (
              <div className="admin-content">
                <h3>Team members</h3>
                <p className="muted">Owner appoints Co-Owners. Co-Owners and Admins can invite moderators. Roles are enforced by the server.</p>
                {teamMembers.map(member => <div className="admin-order" key={member.userId}><div><strong>{member.name || member.email || member.userId}</strong><span>{member.email || 'No email shown'} · {member.role}</span></div></div>)}
                {staffRole?.role === 'owner' && <><h3 className="subhead">Appoint a Co-Owner</h3><form onSubmit={inviteCoOwner}><label>CO-OWNER EMAIL</label><input type="email" value={coOwnerEmail} onChange={event => setCoOwnerEmail(event.target.value)} placeholder="coowner@example.com" required /><button className="primary-btn full">Send Co-Owner invitation <ArrowRight size={16} /></button></form></>}
                <h3 className="subhead">Invite a moderator</h3>
                <p className="muted">
                  The invitee will receive a staff invitation by email. Staff
                  can verify payments and update deliveries, but cannot change
                  shop settings or products.
                </p>
                <form onSubmit={inviteModerator}>
                  <label>MODERATOR EMAIL</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={event => setInviteEmail(event.target.value)}
                    placeholder="moderator@example.com"
                    required
                  />
                  <button className="primary-btn full">
                    Send invitation <ArrowRight size={16} />
                  </button>
                </form>
              </div>
            )}
            <div className="admin-foot">
              <span>Signed in as {user?.email || user?.name || 'staff'}</span>
              <button
                onClick={async () => {
                  await auth.signOut();
                  setUser(null);
                  setStaffRole(null);
                  setAdminOpen(false);
                }}
              >
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function errorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (
      error as { response?: { data?: { error?: string; message?: string } } }
    ).response;
    return response?.data?.error || response?.data?.message || fallback;
  }
  return fallback;
}

export default App;
