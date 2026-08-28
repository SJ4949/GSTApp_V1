import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLogoutMutation } from "@/store/authApiSlice";
import { logOut } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/**
 * Signs the user out everywhere in one place:
 *   1. revokes the refresh token server-side (best-effort — never blocks),
 *   2. clears the persisted auth blob so app restart doesn't rehydrate it,
 *   3. resets the in-memory auth slice.
 *
 * Previously each screen only dispatched `logOut()`, which left the refresh
 * token valid on the server and — worse — left `gst_auth_user` in AsyncStorage,
 * so the next launch silently signed the user back in.
 */
export function useSignOut() {
  const dispatch = useAppDispatch();
  const [logout] = useLogoutMutation();
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);

  return async function signOut() {
    if (refreshToken && !refreshToken.startsWith("demo-")) {
      try {
        await logout({ refreshToken }).unwrap();
      } catch {
        // Token already expired/revoked or network is down — clearing locally
        // is what matters, so swallow and continue.
      }
    }
    await AsyncStorage.removeItem("gst_auth_user").catch(() => {});
    dispatch(logOut());
  };
}
