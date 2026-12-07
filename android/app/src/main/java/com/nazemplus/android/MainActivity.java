package com.nazemplus.android;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;

public class MainActivity extends Activity {
    private static final Class<?>[] ACTIVITIES = {ProfileActivity.P0.class, ProfileActivity.P1.class, ProfileActivity.P2.class, ProfileActivity.P3.class};
    private final int navy=Color.rgb(19,55,79), muted=Color.rgb(104,125,138);
    private int dp(float x){return (int)(x*getResources().getDisplayMetrics().density+.5f);}
    private GradientDrawable shape(int color,int radius,int border){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));if(border!=0)d.setStroke(dp(1),border);return d;}
    private TextView text(String s,int size,int color,boolean bold){TextView t=new TextView(this);t.setText(s);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;}
    @Override public void onCreate(Bundle saved){super.onCreate(saved);getWindow().setStatusBarColor(navy);getWindow().setNavigationBarColor(Color.rgb(238,243,247));showAccounts();}
    private void showAccounts(){
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(Color.rgb(238,243,247));
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);root.setPadding(dp(22),dp(30),dp(22),dp(24));scroll.addView(root);
        TextView badge=text("ن",28,Color.WHITE,true);badge.setGravity(Gravity.CENTER);badge.setBackground(shape(navy,22,0));LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(dp(68),dp(68));bp.gravity=Gravity.CENTER_HORIZONTAL;root.addView(badge,bp);
        TextView title=text("ناظم بلس",25,navy,true);title.setGravity(Gravity.CENTER);LinearLayout.LayoutParams tp=new LinearLayout.LayoutParams(-1,-2);tp.topMargin=dp(14);root.addView(title,tp);
        TextView sub=text("اختر الحساب الذي تريد استخدامه",15,muted,false);sub.setGravity(Gravity.CENTER);LinearLayout.LayoutParams sp=new LinearLayout.LayoutParams(-1,-2);sp.topMargin=dp(4);sp.bottomMargin=dp(22);root.addView(sub,sp);
        TextView section=text("حساباتي",16,navy,true);LinearLayout.LayoutParams hp=new LinearLayout.LayoutParams(-1,-2);hp.bottomMargin=dp(10);root.addView(section,hp);
        for(int i=0;i<ACTIVITIES.length;i++)addAccount(root,i);
        TextView note=text("لكل حساب جلسة مستقلة. استخدم زر التعديل لتغيير الاسم.",13,muted,false);note.setGravity(Gravity.CENTER);LinearLayout.LayoutParams np=new LinearLayout.LayoutParams(-1,-2);np.topMargin=dp(20);root.addView(note,np);
        setContentView(scroll);
    }
    private void addAccount(LinearLayout root,int slot){
        String name=getPreferences(MODE_PRIVATE).getString("name"+slot,"الحساب "+(slot+1));
        LinearLayout card=new LinearLayout(this);card.setGravity(Gravity.CENTER_VERTICAL);card.setOrientation(LinearLayout.HORIZONTAL);card.setPadding(dp(14),dp(12),dp(14),dp(12));card.setBackground(shape(Color.WHITE,18,Color.rgb(211,224,231)));
        TextView avatar=text(""+(slot+1),18,navy,true);avatar.setGravity(Gravity.CENTER);avatar.setBackground(shape(Color.rgb(224,237,243),14,0));card.addView(avatar,new LinearLayout.LayoutParams(dp(48),dp(48)));
        LinearLayout labels=new LinearLayout(this);labels.setOrientation(LinearLayout.VERTICAL);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);lp.setMargins(dp(12),0,dp(8),0);card.addView(labels,lp);
        TextView nameView=text(name,16,navy,true);nameView.setSingleLine(true);nameView.setEllipsize(android.text.TextUtils.TruncateAt.END);labels.addView(nameView);TextView hint=text("اضغط لفتح الحساب",12,muted,false);labels.addView(hint);
        TextView edit=text("تعديل",13,Color.rgb(44,100,126),true);edit.setGravity(Gravity.CENTER);edit.setPadding(dp(8),dp(8),dp(8),dp(8));edit.setContentDescription("تعديل اسم "+name);card.addView(edit);
        View.OnClickListener open=v->{Intent in=new Intent(this,ACTIVITIES[slot]);in.putExtra("profileName",nameView.getText().toString());startActivity(in);};card.setOnClickListener(open);
        View.OnClickListener rename=v->{EditText input=new EditText(this);input.setSingleLine(true);input.setText(nameView.getText());input.setSelectAllOnFocus(true);new AlertDialog.Builder(this).setTitle("تعديل اسم الحساب").setView(input).setNegativeButton("إلغاء",null).setPositiveButton("حفظ",(d,w)->{String n=input.getText().toString().trim();if(!n.isEmpty()){getPreferences(MODE_PRIVATE).edit().putString("name"+slot,n).apply();nameView.setText(n);edit.setContentDescription("تعديل اسم "+n);}}).show();};edit.setOnClickListener(rename);card.setOnLongClickListener(v->{rename.onClick(v);return true;});
        LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(-1,-2);cp.bottomMargin=dp(10);root.addView(card,cp);
    }
}
