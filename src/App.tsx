import React, { useState } from "react";
import { HopstayProvider, useHopstay } from "./context/HopstayContext";
import { TravellerNav } from "./components/Navigation";
import { PhotoLightbox } from "./components/Media";
import { DevicePreviewMode, MobileDeviceFrame } from "./components/MobileDeviceFrame";
import { WelcomeAuthScreen } from "./screens/WelcomeAuthScreen";
import { ExploreScreen } from "./screens/ExploreScreen";
import { DestinationScreen } from "./screens/DestinationScreen";
import { StayDetailScreen } from "./screens/StayDetailScreen";
import { RideBookingScreen } from "./screens/RideBookingScreen";
import { CheckoutScreen } from "./screens/CheckoutScreen";
import { AskMeScreen } from "./screens/AskMeScreen";
import { WishlistScreen } from "./screens/WishlistScreen";
import { TripsScreen } from "./screens/TripsScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { MessagesScreen } from "./screens/MessagesScreen";
import { PartnerModeScreen } from "./screens/partner/PartnerModeScreen";

function AppShell() {
  const [deviceMode, setDeviceMode] = useState<DevicePreviewMode>("ios");
  const {
    data,
    hasEnteredApp,
    showAuthModal,
    partnerMode,
    travellerTab,
    currentRoute,
    toast,
    lightboxState,
    signInWithPhone,
    continueAsGuest,
    closeAuth,
    selectTravellerTab,
    closeLightbox,
  } = useHopstay();

  const messageCount = new Set(data.messages.map((m) => m.threadId)).size;

  const useDarkStatusBar =
    hasEnteredApp &&
    (partnerMode || (currentRoute.screen === "Root" && travellerTab === "askme"));

  if (!hasEnteredApp) {
    return (
      <MobileDeviceFrame mode={deviceMode} onChangeMode={setDeviceMode} darkStatusBar>
        <WelcomeAuthScreen
          onAuthenticated={signInWithPhone}
          onContinueAsGuest={continueAsGuest}
        />
      </MobileDeviceFrame>
    );
  }

  const isRootScreen = currentRoute.screen === "Root";

  let content: React.ReactNode;
  if (partnerMode) {
    content = <PartnerModeScreen />;
  } else if (!isRootScreen) {
    switch (currentRoute.screen) {
      case "Destination":
        content = <DestinationScreen slug={currentRoute.slug} />;
        break;
      case "StayDetail":
        content = (
          <StayDetailScreen
            stayId={currentRoute.stayId}
            checkIn={currentRoute.checkIn}
            checkOut={currentRoute.checkOut}
            guests={currentRoute.guests}
          />
        );
        break;
      case "RideBooking":
        content = (
          <RideBookingScreen
            vehicleId={currentRoute.vehicleId}
            initialType={currentRoute.initialType}
            pickupDate={currentRoute.pickupDate}
            returnDate={currentRoute.returnDate}
          />
        );
        break;
      case "Checkout":
        content = (
          <CheckoutScreen
            stayId={currentRoute.stayId}
            checkIn={currentRoute.checkIn}
            checkOut={currentRoute.checkOut}
            guests={currentRoute.guests}
          />
        );
        break;
      case "Messages":
        content = <MessagesScreen />;
        break;
      default:
        content = <ExploreScreen />;
    }
  } else {
    switch (travellerTab) {
      case "askme":
        content = <AskMeScreen />;
        break;
      case "wishlist":
        content = <WishlistScreen />;
        break;
      case "trips":
        content = <TripsScreen />;
        break;
      case "messages":
        content = <MessagesScreen asTab />;
        break;
      case "profile":
        content = <ProfileScreen />;
        break;
      case "explore":
      default:
        content = <ExploreScreen />;
    }
  }

  const showTravellerNav = !partnerMode && isRootScreen;

  return (
    <MobileDeviceFrame
      mode={deviceMode}
      onChangeMode={setDeviceMode}
      darkStatusBar={useDarkStatusBar}
    >
      <div className="min-h-full w-full bg-[#FBF9F6] text-[#1B1C1A]">
        {showTravellerNav ? (
          <TravellerNav
            activeTab={travellerTab}
            onSelect={selectTravellerTab}
            messageCount={messageCount}
          />
        ) : null}

        <div className={showTravellerNav ? "@min-[600px]:pl-[84px]" : ""}>{content}</div>

        {/* Auth Overlay Modal when triggered from guest actions */}
        {showAuthModal ? (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-[#FBF9F6]">
            <WelcomeAuthScreen
              onAuthenticated={signInWithPhone}
              onContinueAsGuest={closeAuth}
              onClose={closeAuth}
            />
          </div>
        ) : null}

        {/* Full-Resolution Photo Lightbox */}
        {lightboxState ? (
          <PhotoLightbox
            photos={lightboxState.photos}
            initialIndex={lightboxState.index}
            title={lightboxState.title}
            onClose={closeLightbox}
          />
        ) : null}

        {/* Toast Notification */}
        {toast ? (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2.5 text-xs font-semibold whitespace-nowrap shadow-hop-md transition-all @min-[600px]:bottom-6 ${
              toast.tone === "error"
                ? "bg-[#BA1A1A] text-white"
                : toast.tone === "success"
                  ? "bg-[#2C694E] text-white"
                  : "bg-[#1B1C1A] text-white"
            }`}
          >
            {toast.text}
          </div>
        ) : null}
      </div>
    </MobileDeviceFrame>
  );
}

export function App() {
  return (
    <HopstayProvider>
      <AppShell />
    </HopstayProvider>
  );
}

export default App;
