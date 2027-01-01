import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSession } from "./SessionContext";

export const accents = [
  {name:"Blue", day:"#2479AD", night:"#79C9FF", sent:"#DDF1FF", deep:"#204969"},
  {name:"Teal", day:"#08786E", night:"#67DDCA", sent:"#D3F7EC", deep:"#15524B"},
  {name:"Green", day:"#34793F", night:"#99E7A3", sent:"#DFF6D8", deep:"#275236"},
  {name:"Violet", day:"#7650AC", night:"#CEACFF", sent:"#EEE4FF", deep:"#493568"},
  {name:"Rose", day:"#AC3F71", night:"#FFA6CD", sent:"#FFDEED", deep:"#62334E"},
  {name:"Orange", day:"#AD5125", night:"#FFB487", sent:"#FFE7CF", deep:"#623B28"},
];
export type Preferences = { dark: boolean; accent: number; size: number };
export const defaults: Preferences = {dark:false, accent:0, size:16};

function palette(p: Preferences) {
  const a = accents[p.accent];
  return {
    ...p, header:p.dark ? a.deep : a.day, highlight:p.dark ? a.night : a.day,
    panel:p.dark ? "#1B2938" : "#FFFFFF", ink:p.dark ? "#F1F6FA" : "#182A38",
    hint:p.dark ? "#BACAD8" : "#576C7B", wall:p.dark ? "#0F1D29" : "#D6E6DE",
    bg:p.dark ? "#111D28" : "#EEF3F6", sent:p.dark ? a.deep : a.sent,
    match:p.dark ? "#664D18" : "#FFF2AC",
  };
}

type Patch = Partial<Preferences> | ((previous: Preferences) => Partial<Preferences>);
type Value = {
  theme: ReturnType<typeof palette>;
  update: (patch:Patch)=>void;
  status: "reading"|"saving"|"ready"|"failed";
};
const Context = createContext<Value | null>(null);
export function useAppearance() {
  const value = useContext(Context);
  if (!value) throw Error("AppearanceProvider missing");
  return value;
}
export function AppearanceProvider({children}:React.PropsWithChildren) {
  const {phoneNumber} = useSession();
  return <Store key={phoneNumber} storageKey={"@omar_appearance_v1:"+phoneNumber}>{children}</Store>;
}

function Store({children,storageKey}:React.PropsWithChildren<{storageKey:string}>) {
  const [prefs,setPrefs] = useState(defaults);
  const [status,setStatus] = useState<Value["status"]>("reading");
  const current = useRef(defaults);
  const queue = useRef(Promise.resolve());
  const version = useRef(0);

  useEffect(()=>{
    let active=true;
    AsyncStorage.getItem(storageKey).then(raw=>{
      if (!active) return;
      if (raw!==null) {
        const p = JSON.parse(raw);
        if (typeof p?.dark!=="boolean" || !Number.isInteger(p.accent) || !accents[p.accent] ||
            !Number.isInteger(p.size) || p.size<12 || p.size>24) throw Error("Invalid appearance");
        current.current=p;
        setPrefs(p);
      }
      setStatus("ready");
    }).catch(()=>{if (active) setStatus("failed");});
    return ()=>{active=false; version.current++;};
  },[storageKey]);

  function update(patch:Patch){
    if (status==="reading") return;
    const changes=typeof patch==="function" ? patch(current.current) : patch;
    const next={...current.current,...changes};
    next.size=Math.min(24,Math.max(12,next.size));
    if (!accents[next.accent]) return;
    current.current=next;
    setPrefs(next);
    setStatus("saving");
    const revision=++version.current;
    // Keep rapid taps in order even when a previous write is still running.
    queue.current=queue.current.then(()=>AsyncStorage.setItem(storageKey,JSON.stringify(next)))
      .then(()=>{if(revision===version.current) setStatus("ready");})
      .catch(()=>{if(revision===version.current) setStatus("failed");});
  }
  return <Context.Provider value={{theme:palette(prefs),update,status}}>{children}</Context.Provider>;
}
