(function () {
  'use strict';

  const groups = {
    overview: 'Tổng quan di tích',
    approach: 'Cổng và lối đi',
    courtyard: 'Không gian sân',
    interior: 'Hành lang và nội thất',
    worship: 'Không gian thờ tự'
  };

  // duration là số giây đọc dự kiến ở tốc độ chuẩn.
  const entries = [
    {
      id: '0-01_bentrong',
      group: groups.interior,
      script: 'Dưới mái ngói, những cột gỗ lớn chia gian nhà thành từng nhịp. ' +
        'Tấm bảng nền đen, chữ vàng ghi danh sách công đức, đặt sát vách trên bệ có đường chạm uốn lượn. ' +
        'Từ khoảng nền gạch bên tấm bảng, có thể nhìn dọc theo hàng cột, nơi ánh sáng từ sân chiếu vào dưới mép mái.',
      audioSrc: null,
      duration: 25
    },
    {
      id: '1-01_toancanh',
      group: groups.overview,
      script: 'Khoảng sân rộng lát gạch đỏ là nơi dễ thấy bố cục của khuôn viên. ' +
        'Quanh chân cột cờ, những viên gạch đã sẫm màu ở nhiều chỗ. ' +
        'Mái ngói thấp của dãy nhà gỗ trải ngang một cạnh sân, với đầu mái uốn cong và dãy đèn lồng dưới hiên. ' +
        'Hai chậu cây lớn đặt cách nhau một khoảng rộng, vừa đủ để nhìn trọn mặt nhà. ' +
        'Ở những cạnh sân khác, dãy cột sáng màu, hàng tường thấp và cổng mái cong hiện lên giữa các tán cây. ' +
        'Từ giữa sân, có thể thấy rõ khoảng trống lát gạch nối những lối đi và các nếp nhà quanh nó.',
      audioSrc: null,
      duration: 46
    },
    {
      id: '2-02_bentrong',
      group: groups.interior,
      script: 'Lối lát gạch men thu hẹp giữa tường sáng màu và hàng cột tròn. ' +
        'Dọc vách, các pho tượng nhỏ mặc áo đỏ ánh vàng được đặt thành hàng trong hốc vòm. ' +
        'Những món gốm hoa lam hiện rõ ở tầm mắt. ' +
        'Theo chiều lối đi, các thanh đỡ mái còn để lộ những hàng ngói bên trên.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '3-03_bentrong',
      group: groups.worship,
      script: 'Qua dãy cửa gỗ, ban thờ nổi bật trong gian nhà nhờ khung chạm màu vàng và hai dải chữ dọc cạnh cột. ' +
        'Bình gốm, hoa và các đồ thờ được bày trên mặt ban. ' +
        'Hai bên có những pho tượng lớn đặt trên bệ riêng. ' +
        'Nền gạch để thoáng dọc theo dãy cửa, giúp thấy rõ cách các ban được bố trí dưới cùng một mái. ' +
        'Trên cao, xà gỗ sẫm màu chạy qua từng nhịp cột, giữ dáng mái hiện rõ trong gian thờ.',
      audioSrc: null,
      duration: 35
    },
    {
      id: '4-04_san',
      group: groups.courtyard,
      script: 'Những bậc đá chạy dọc chân hiên đánh dấu chỗ chuyển từ sân lên dãy nhà. ' +
        'Gần bậc thềm, chiếc lư màu xám nằm giữa hai đèn đá, trên cùng đường nhìn với cửa mở vào gian trong. ' +
        'Dưới mái ngói, đèn lồng đỏ treo thành hàng, còn hai ô tròn nằm trên những mảng tường sáng. ' +
        'Qua khoảng sân có thể thấy một gốc cây lớn và pho tượng trắng giữa các bồn cây thấp. ' +
        'Qua khoảng sân rộng, có thể thấy trọn đường ngang của hiên và bậc thềm.',
      audioSrc: null,
      duration: 36
    },
    {
      id: '5-05_san',
      group: groups.courtyard,
      script: 'Ba thân cau vươn qua mép mái, đánh dấu dãy hiên có hàng cột sáng màu. ' +
        'Dọc theo nền sân lát gạch, có thể thấy các dãy nhà đổi hướng quanh khoảng trống. ' +
        'Cạnh chân hiên, một kiến trúc nhỏ với các tầng mái cong nổi bật giữa những đường mái dài và các trụ vuông.',
      audioSrc: null,
      duration: 23
    },
    {
      id: '6-06_san',
      group: groups.courtyard,
      script: 'Ngay mép sân là bể nước viền gạch hai màu. ' +
        'Những khối đá sẫm màu nhô khỏi mặt nước, nằm trong bóng cây cùng các chậu trồng cây thấp. ' +
        'Nền gạch vòng theo mép bể rồi mở ra khoảng sân rộng. ' +
        'Từ dưới tán cây vẫn nhìn thấy bậc đá, hàng cột và những chiếc đèn lồng dưới mái hiên.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '7-07_san',
      group: groups.courtyard,
      script: 'Giữa tán lá, pho tượng màu trắng đặt trên bệ cao, cạnh hoa và những đĩa quả. ' +
        'Ở tầm thấp hơn có lư hương chạm nổi và các đèn đá dáng mái nhỏ. ' +
        'Lối gạch thu hẹp giữa các chậu cây, tạo một khoảng yên dưới bóng lá, cách mặt sân rộng chỉ một đoạn ngắn.',
      audioSrc: null,
      duration: 22
    },
    {
      id: '8-08_cong',
      group: groups.approach,
      script: 'Đường bê tông xám gặp nền gạch đỏ tại mép sân. ' +
        'Chiếc ghế đá cạnh trụ vuông là một dấu mốc ngay chỗ đổi nền. ' +
        'Từ đây, lối bê tông chạy dọc theo hai thành thấp với cây xanh mọc sát mép. ' +
        'Qua các thành thấp có thể thấy bồn trồng cây và một khoảng mặt nước.',
      audioSrc: null,
      duration: 23
    },
    {
      id: '9-09_cong',
      group: groups.approach,
      script: 'Lối bê tông có hai thành thấp dẫn tới một vòm cổng. ' +
        'Hai tầng mái nằm trên vòm, với những đầu mái vươn cong và các mảng trang trí dưới đường nóc. ' +
        'Thân cổng có các dải chữ chạy dọc, còn hai cánh cửa mở sát hai phía của lối đi. ' +
        'Dọc thành lối, cây mọc xen với những khoảng nhìn ra mặt nước. ' +
        'Qua vòm cổng, nền đường tiếp tục dưới bóng những tán cây.',
      audioSrc: null,
      duration: 32
    },
    {
      id: '10-10_cong',
      group: groups.approach,
      script: 'Trên mặt tường sáng hai bên vòm cổng có hai chữ lớn màu sẫm. ' +
        'Các chậu trắng đặt ở chân tường, gần hai cánh cửa đang mở. ' +
        'Dọc bờ rào sắt, nền bê tông chạy sát mép gạch. ' +
        'Khoảng sân rộng và dãy cột sáng màu hiện rõ từ lối này.',
      audioSrc: null,
      duration: 22
    },
    {
      id: '11-11_bentrong',
      group: groups.interior,
      script: 'Mặt trống cạnh cột có hình ngôi sao ở giữa và một vòng họa tiết tam giác quanh viền. ' +
        'Ánh sáng qua cửa đang mở làm rõ những nét ấy. ' +
        'Trong gian, một khung gỗ đỏ đặt trên giá, với các đầu rồng chạm màu vàng. ' +
        'Các chi tiết sáng màu nổi bật dưới hàng xà gỗ mộc.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '12-12_bentrong',
      group: groups.interior,
      script: 'Chiếc chiêng treo sát cột gỗ, có núm tròn nhô lên giữa lòng. ' +
        'Từ cột này, một lối hẹp chạy men theo các tấm cửa gỗ sẫm. ' +
        'Ở khoảng trống bên ô cửa có song sắt, nền gạch và bệ vuông dưới chân cột hiện rõ. ' +
        'Trên cao, các đầu xà chạm nổi gặp nhau dưới mái ngói.',
      audioSrc: null,
      duration: 23
    },
    {
      id: '13-13_bentrong',
      group: groups.worship,
      script: 'Ban thờ đặt trên một bệ cao ốp gạch nâu. ' +
        'Ba bát hương hiện rõ trên mặt ban, xen giữa các đồ thờ có chi tiết màu vàng. ' +
        'Khoảng nền gạch quanh bệ chỉ vừa một lối hẹp cạnh cột sơn đỏ. ' +
        'Ở mép lối, những lớp gỗ chạm màu đỏ và vàng nổi lên trên nền tường sáng.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '14-14_bentrong',
      group: groups.worship,
      script: 'Sát dãy vách gỗ sẫm là một ban thờ có nhiều đường chạm màu vàng trên nền đỏ. ' +
        'Giữa mặt ban là bát hương lớn, hai bên đặt chân đèn và các đồ lễ. ' +
        'Từ khoảng nền gạch giữa ban và vách, có thể thấy phần chân ban chạm nổi và các tấm cửa dày vươn tới xà mái.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '15-15_bentrong',
      group: groups.worship,
      script: 'Hai chiếc lọng vàng đánh dấu lối tới gian thờ. ' +
        'Từ khoảng nền gạch, tấm chiếu xanh dẫn mắt về chiếc bàn phủ vải vàng, rồi đến các lớp đồ thờ trong khung gỗ đỏ. ' +
        'Bao quanh gian thờ là những cột gỗ lớn còn để mộc. ' +
        'Ở chỗ đầu cột gặp xà, các mảng chạm nổi hiện rõ dưới mái ngói. ' +
        'Từ khoảng đứng giữa hai hàng cột, có thể thấy cả cách bài trí gian thờ lẫn kết cấu của những gian kề bên.',
      audioSrc: null,
      duration: 35
    },
    {
      id: '16-16_bentrong',
      group: groups.worship,
      script: 'Đôi bình gốm hoa lam đặt cân xứng cạnh chiếc bàn phủ vải vàng. ' +
        'Gần mỗi bình có một tượng chim dáng cao, cổ cong. ' +
        'Ở hai phía của gian, các vật cán dài có đầu chạm màu vàng dựng thẳng trên giá gỗ đỏ. ' +
        'Từ khoảng chiếu xanh, những chi tiết ấy hiện rõ giữa hàng cột vẽ họa tiết.',
      audioSrc: null,
      duration: 24
    },
    {
      id: '17-17_bentrong',
      group: groups.interior,
      script: 'Một khoảng rộng dưới mái ngói mở thẳng ra sân lát gạch. ' +
        'Hàng cột tròn nằm dọc phần hiên. ' +
        'Dãy cửa gỗ sẫm tạo thành một vách dài bên trong. ' +
        'Dưới mái, các thanh xà và những mảng chạm ở đầu cột hiện rõ. ' +
        'Qua các nhịp cột còn có thể thấy đèn lồng và dãy mái ngói bên kia sân.',
      audioSrc: null,
      duration: 24
    }
  ];

  const titles = new Map(window.APP_DATA.scenes.map(({ id, name }) => [id, name]));
  window.NARRATION_DATA = Object.freeze(Object.fromEntries(entries.map((entry) => [
    entry.id,
    Object.freeze({ ...entry, title: titles.get(entry.id) })
  ])));
})();
