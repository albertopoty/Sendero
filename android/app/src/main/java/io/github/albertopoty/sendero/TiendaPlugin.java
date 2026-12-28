package io.github.albertopoty.sendero;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

/** Actualizaciones de Google Play. Solo lo usa el paquete de la tienda (PLAY en index.html). */
@CapacitorPlugin(name = "Tienda")
public class TiendaPlugin extends Plugin {

    private AppUpdateManager gestor;

    @Override
    public void load() {
        gestor = AppUpdateManagerFactory.create(getContext());
    }

    // Incluye una actualización que se quedó a medias: se retoma con el mismo botón
    private static boolean disponible(AppUpdateInfo info) {
        int estado = info.updateAvailability();
        return estado == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS
            || (estado == UpdateAvailability.UPDATE_AVAILABLE && info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE));
    }

    /** Devuelve { disponible }. Falla si la app no se instaló desde Google Play. */
    @PluginMethod
    public void comprobar(PluginCall call) {
        gestor.getAppUpdateInfo()
            .addOnSuccessListener(info -> call.resolve(new JSObject().put("disponible", disponible(info))))
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }

    /** Abre la pantalla de actualización de Google Play, que instala la versión nueva y reinicia el juego. */
    @PluginMethod
    public void actualizar(PluginCall call) {
        gestor.getAppUpdateInfo()
            .onSuccessTask(info -> gestor.startUpdateFlow(info, getActivity(), AppUpdateOptions.defaultOptions(AppUpdateType.IMMEDIATE)))
            .addOnSuccessListener(resultado -> call.resolve())
            .addOnFailureListener(e -> call.reject(e.getMessage()));
    }
}
