package com.nazemplus.android;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;

public abstract class ProfileActivity extends Activity {
    public static final class P0 extends ProfileActivity { protected int slot(){return 0;} }
    public static final class P1 extends ProfileActivity { protected int slot(){return 1;} }
    public static final class P2 extends ProfileActivity { protected int slot(){return 2;} }
    public static final class P3 extends ProfileActivity { protected int slot(){return 3;} }
    protected abstract int slot();
    private static boolean configured=false;
    private static final String ROOT="https://nazem-plus.com/";
    private WebView web; private ProgressBar progress; private String uiScript,layoutScript; private ValueCallback<Uri[]> upload;
    private android.content.SharedPreferences prefs;
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.rgb(19,55,79)); getWindow().setNavigationBarColor(Color.rgb(238,243,247));
        if (!configured) { WebView.setDataDirectorySuffix("nazem_account_"+slot()); configured=true; }
        prefs=getSharedPreferences("settings_"+slot(),MODE_PRIVATE);
        uiScript=readAsset("nazem-ui.js");layoutScript=readAsset("nazem-v39.js");
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(Color.rgb(238,243,247));root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        LinearLayout bar=new LinearLayout(this);bar.setGravity(Gravity.CENTER_VERTICAL);bar.setPadding(dp(8),dp(6),dp(8),dp(6));bar.setBackgroundColor(Color.rgb(23,61,87));
        Button settings=barButton("⚙",v->settings()); Button back=barButton("رجوع",v->guarded("back")); Button reload=barButton("تحديث",v->guarded("reload")); Button accounts=barButton("الحسابات",v->guarded("accounts"));
        for(Button b:new Button[]{settings,back,reload,accounts}){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,dp(46),1);p.setMargins(dp(3),0,dp(3),0);bar.addView(b,p);}root.addView(bar);
        progress=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);progress.setMax(100);progress.setVisibility(View.GONE);root.addView(progress,new LinearLayout.LayoutParams(-1,dp(2)));
        web=new WebView(this);web.setBackgroundColor(Color.WHITE);WebSettings st=web.getSettings();st.setJavaScriptEnabled(true);st.setTextZoom(100);st.setDomStorageEnabled(true);st.setDatabaseEnabled(true);st.setAllowFileAccess(false);st.setAllowContentAccess(false);st.setSupportMultipleWindows(false);st.setJavaScriptCanOpenWindowsAutomatically(false);st.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); CookieManager.getInstance().setAcceptCookie(true);CookieManager.getInstance().setAcceptThirdPartyCookies(web,true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){Uri u=req.getUrl();String scheme=u.getScheme()==null?"":u.getScheme();String host=u.getHost()==null?"":u.getHost();if((scheme.equals("https"))&&(host.equals("nazem-plus.com")||host.endsWith(".nazem-plus.com")))return false; if(req.isForMainFrame()&&scheme.equals("https")){try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){} }return true;}
            @Override public void onPageFinished(WebView view,String url){super.onPageFinished(view,url);Uri u=Uri.parse(url);if("https".equals(u.getScheme())&&"nazem-plus.com".equals(u.getHost())){view.evaluateJavascript(uiScript,null);view.evaluateJavascript(layoutScript,null);apply();}CookieManager.getInstance().flush();}
            @Override public void onReceivedSslError(WebView v,SslErrorHandler h,android.net.http.SslError e){h.cancel();}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onProgressChanged(WebView v,int p){progress.setProgress(p);progress.setVisibility(p>=100?View.GONE:View.VISIBLE);}
            @Override public boolean onJsAlert(WebView v,String u,String msg,JsResult result){new AlertDialog.Builder(ProfileActivity.this).setMessage(msg).setPositiveButton("حسناً",(d,w)->result.confirm()).setOnCancelListener(d->result.cancel()).show();return true;}
            @Override public boolean onJsConfirm(WebView v,String u,String msg,JsResult result){new AlertDialog.Builder(ProfileActivity.this).setMessage(msg).setPositiveButton("موافق",(d,w)->result.confirm()).setNegativeButton("إلغاء",(d,w)->result.cancel()).setOnCancelListener(d->result.cancel()).show();return true;}
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(upload!=null)upload.onReceiveValue(null);upload=cb;try{startActivityForResult(p.createIntent(),42);return true;}catch(Exception ex){upload=null;cb.onReceiveValue(null);return false;}}
        });
        root.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);apply();web.loadUrl(ROOT);
    }
    private int dp(float n){return (int)(n*getResources().getDisplayMetrics().density+.5f);}
    private Button barButton(String text,View.OnClickListener action){Button b=new Button(this);b.setText(text);b.setTextSize(13);b.setSingleLine(true);b.setEllipsize(android.text.TextUtils.TruncateAt.END);b.setAllCaps(false);b.setMinWidth(0);b.setMinimumWidth(0);b.setPadding(dp(3),0,dp(3),0);b.setTextColor(Color.WHITE);b.setTypeface(Typeface.DEFAULT,Typeface.BOLD);GradientDrawable bg=new GradientDrawable();bg.setColor(Color.rgb(50,88,111));bg.setCornerRadius(dp(13));bg.setStroke(dp(1),Color.rgb(105,139,157));b.setBackground(bg);b.setOnClickListener(action);return b;}
    private String readAsset(String name){try(InputStream in=getAssets().open(name);ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1)out.write(b,0,n);return out.toString("UTF-8");}catch(IOException e){return "";}}
    private boolean isSite(){Uri u=Uri.parse(web.getUrl()==null?"":web.getUrl());return "https".equals(u.getScheme())&&"nazem-plus.com".equals(u.getHost());}
    private void apply(){boolean pinch=prefs.getBoolean("pinch",false),desktop=prefs.getBoolean("desktop",false);WebSettings st=web.getSettings();st.setSupportZoom(pinch);st.setBuiltInZoomControls(pinch);st.setDisplayZoomControls(false);st.setTextZoom(100);st.setUseWideViewPort(true);st.setLoadWithOverviewMode(desktop);
        String[] ids={"original","sand","night","violet"};String[] hex={"#315D78","#806247","#687B91","#7659A8"};String[] bg={"#EEF3F7","#F1E9DD","#11151B","#F0ECF7"};String[] ink={"#172B3A","#34291E","#F2F5F8","#2A2338"};int n=Math.max(0,Math.min(3,prefs.getInt("theme",0)));JSONObject o=new JSONObject();try{o.put("theme",ids[n]);o.put("primary",hex[n]);o.put("surface",bg[n]);o.put("ink",ink[n]);o.put("dark",n==2);o.put("desktop",desktop);o.put("pinchZoom",pinch);o.put("keyboard",prefs.getBoolean("keyboard",true));o.put("profileId","android-profile-"+slot());o.put("scale",1);}catch(Exception ignored){} if(isSite())web.evaluateJavascript("window.__nazemUI && window.__nazemUI.apply("+o+")",null);
    }
    private void settings(){
        LinearLayout body=new LinearLayout(this);body.setOrientation(LinearLayout.VERTICAL);body.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);body.setPadding(dp(20),dp(12),dp(20),dp(8));
        TextView subtitle=new TextView(this);subtitle.setText("خصّص عرض ناظم حسب جهازك");subtitle.setTextColor(Color.rgb(105,125,138));subtitle.setTextSize(14);body.addView(subtitle);
        Switch pinch=settingSwitch(body,"تكبير وتصغير الصفحة بالأصابع",prefs.getBoolean("pinch",false));
        Switch desktop=settingSwitch(body,"عرض نسخة سطح المكتب",prefs.getBoolean("desktop",false));
        Switch keyboard=settingSwitch(body,"فتح القوائم دون لوحة مفاتيح",prefs.getBoolean("keyboard",true));
        TextView version=new TextView(this);version.setText("ناظم للأندرويد · الإصدار 1.1");version.setTextColor(Color.rgb(105,125,138));version.setTextSize(12);version.setGravity(Gravity.CENTER);LinearLayout.LayoutParams vp=new LinearLayout.LayoutParams(-1,-2);vp.topMargin=dp(20);body.addView(version,vp);
        ScrollView sc=new ScrollView(this);sc.addView(body);
        new AlertDialog.Builder(this).setTitle("الإعدادات").setView(sc).setNeutralButton("المظهر",(d,w)->chooseTheme()).setNegativeButton("إلغاء",null).setPositiveButton("حفظ",(d,w)->{boolean modeChanged=prefs.getBoolean("desktop",false)!=desktop.isChecked();prefs.edit().putBoolean("pinch",pinch.isChecked()).putBoolean("desktop",desktop.isChecked()).putBoolean("keyboard",keyboard.isChecked()).apply();apply();if(modeChanged)guarded("reload");}).show();
    }
    private Switch settingSwitch(LinearLayout body,String label,boolean checked){Switch s=new Switch(this);s.setText(label);s.setTextSize(15);s.setTextColor(Color.rgb(23,61,87));s.setChecked(checked);s.setPadding(dp(4),dp(16),dp(4),dp(16));body.addView(s,new LinearLayout.LayoutParams(-1,-2));return s;}
    private void chooseTheme(){String[] names={"أزرق هادئ","رملي دافئ","ليل فحمي","بنفسجي هادئ"};new AlertDialog.Builder(this).setTitle("المظهر").setSingleChoiceItems(names,prefs.getInt("theme",0),(d,i)->{prefs.edit().putInt("theme",i).apply();apply();d.dismiss();settings();}).setNegativeButton("إلغاء",null).show();}
    private void guarded(String action){if(!isSite()){navigate(action);return;}web.evaluateJavascript("window.__nazemUI ? JSON.stringify({count:window.__nazemUI.pendingCount(),saving:window.__nazemUI.isSaving()}) : null",value->{try{if(value==null||value.equals("null")){new AlertDialog.Builder(this).setMessage("تعذر التحقق من التغييرات المعلقة. انتظر اكتمال تحميل الصفحة ثم حاول مرة أخرى.").setPositiveButton("حسناً",null).show();return;}String decoded=new org.json.JSONTokener(value).nextValue().toString();JSONObject o=new JSONObject(decoded);if(o.optInt("count")>0||o.optBoolean("saving")){new AlertDialog.Builder(this).setTitle("توجد تغييرات معلقة").setMessage("احفظ التغييرات أو انتظر اكتمال الحفظ قبل المتابعة.").setPositiveButton("البقاء في الصفحة",null).show();return;}navigate(action);}catch(Exception ex){new AlertDialog.Builder(this).setMessage("تعذر التحقق من التغييرات. بقيت الصفحة مفتوحة.").setPositiveButton("حسناً",null).show();}});}
    private void navigate(String action){switch(action){case "back":if(web.canGoBack())web.goBack();else web.evaluateJavascript("if(history.length>1 && (location.pathname!=='/' || location.hash)) history.back()",null);break;case "reload":web.reload();break;case "accounts":finish();break;}}
    @Override public void onBackPressed(){guarded("back");}
    @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==42&&upload!=null){upload.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));upload=null;}}
    @Override protected void onDestroy(){if(upload!=null){upload.onReceiveValue(null);upload=null;}if(web!=null){web.stopLoading();web.destroy();web=null;}super.onDestroy();}
}
