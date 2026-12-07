package com.nazemplus.android;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.Color;
import android.view.*;
import android.widget.*;

public class MainActivity extends Activity {
    private static final Class<?>[] ACTIVITIES = {ProfileActivity.P0.class, ProfileActivity.P1.class, ProfileActivity.P2.class, ProfileActivity.P3.class};
    @Override public void onCreate(Bundle saved) { super.onCreate(saved); showAccounts(); }
    private void showAccounts() {
        LinearLayout root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setPadding(24,32,24,24); root.setBackgroundColor(Color.rgb(238,243,247)); root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        TextView title = new TextView(this); title.setText("ناظم بلس"); title.setTextSize(27); title.setTextColor(Color.rgb(23,61,87)); root.addView(title);
        TextView sub = new TextView(this); sub.setText("اختر حساباً للدخول. لكل حساب جلسة مستقلة. اضغط مطولاً لتعديل الاسم."); sub.setTextSize(15); root.addView(sub);
        for(int i=0;i<ACTIVITIES.length;i++) {
            final int slot=i; Button account=new Button(this); account.setAllCaps(false);
            String name=getPreferences(MODE_PRIVATE).getString("name"+slot,"الحساب "+(slot+1)); account.setText(name);
            account.setOnClickListener(v -> { Intent in=new Intent(this,ACTIVITIES[slot]); in.putExtra("profileName", account.getText().toString()); startActivity(in); });
            account.setOnLongClickListener(v -> { EditText input=new EditText(this); input.setSingleLine(true); input.setText(account.getText()); new AlertDialog.Builder(this).setTitle("اسم الحساب").setView(input).setNegativeButton("إلغاء",null).setPositiveButton("حفظ",(d,w)->{String n=input.getText().toString().trim(); if(!n.isEmpty()){getPreferences(MODE_PRIVATE).edit().putString("name"+slot,n).apply();account.setText(n);}}).show();return true; });
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.topMargin=16;root.addView(account,lp);
        }
        setContentView(root);
    }
}
