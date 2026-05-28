import Java from "frida-java-bridge";
import "frida-il2cpp-bridge";
setTimeout(() => {
  Il2Cpp.perform(() => {
      // --- Step 1: Get class references ---
      const gameEntryKlass = Il2Cpp.domain
          .assembly("Assembly-CSharp")
          .image
          .class("COW.COWGameEntry");
  
      const sceneKlass = Il2Cpp.domain
          .assembly("Assembly-CSharp")
          .image
          .class("COW.UIFrontEndScene");
  
      if (!gameEntryKlass || !sceneKlass) {
          return console.error("[!] Required classes not found");
      }
      
      const argArray = Il2Cpp.array(
          Il2Cpp.corlib.class("System.Object"),
          [Il2Cpp.boxed(true)] // adjust if method needs multiple args
      );
  
      // --- Step 2: Hook OnApplicationPause ---
      const onPauseMethod = gameEntryKlass.method<void>("OnApplicationPause");
  
      onPauseMethod.implementation = function (paused: boolean) {
          // Call original method first
          this.method<void>("OnApplicationPause").invoke(paused);
  
          console.log("[+] OnApplicationPause called, paused =", paused);
  
          // --- Step 3: Check UIFrontEndScene instance ---
          const sceneInstance = Il2Cpp.gc.choose(sceneKlass)[0];
          if (!sceneInstance) {
              return console.warn("[!] No UIFrontEndScene instance found");
          }
  
          // --- Step 4: Call DebugBtnState ---
          const state = sceneInstance.method<boolean>("DebugBtnState").invoke();
          console.log("[+] DebugBtnState =", state);
  
          // --- Step 5: Call ShowDebugBtn if needed ---
          if (!state) {
  
              try {
                  sceneInstance.method<void>("ShowDebugBtn").invoke(argArray);
                  console.log("[+] ShowDebugBtn called successfully");
              } catch (e) {
                  console.error("[!] Failed to call ShowDebugBtn:", e);
              }
          }
      };
  }, "main");
}, 15 * 1000);
